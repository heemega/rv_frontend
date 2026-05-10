require_cmd pg_dump
require_cmd gzip
-require_cmd rclone
+require_cmd gdrive
require_cmd curl
require_cmd python3

log "Starting pg_dump of '$DB_NAME' from $DB_HOST:$DB_PORT"
-ARTIFACT="$OUT_DIR/pg_${DB_NAME}_${HOST_TAG}_${TS}.sql"
-if [[ -n "$DB_PASS" ]]; then PGPASSWORD="$DB_PASS" pg_dump \
-  --host="$DB_HOST" --port="$DB_PORT" --username="$DB_USER" \
-  --format=plain --clean --if-exists --no-owner $EXTRA_OPTS "$DB_NAME" > "$ARTIFACT"
-else
-  pg_dump \
-  --host="$DB_HOST" --port="$DB_PORT" --username="$DB_USER" \
-  --format=plain --clean --if-exists --no-owner $EXTRA_OPTS "$DB_NAME" > "$ARTIFACT"
-fi
-log "Dump complete: $ARTIFACT"
-
-gzip -9 "$ARTIFACT"
-ARTIFACT="${ARTIFACT}.gz"
-if command -v sha256sum >/dev/null 2>&1; then
-  sha256sum "$ARTIFACT" > "${ARTIFACT}.sha256"
-else
-  shasum -a 256 "$ARTIFACT" > "${ARTIFACT}.sha256"
-fi
-SUMFILE="${ARTIFACT}.sha256"
-log "Compressed & checksummed: $(basename "$ARTIFACT")"
-
-# Upload to Google Drive
-log "Uploading to Drive: ${DRIVE_REMOTE}:${DRIVE_PATH}"
-rclone mkdir "${DRIVE_REMOTE}:${DRIVE_PATH}" || true
-rclone copyto "$ARTIFACT" "${DRIVE_REMOTE}:${DRIVE_PATH}/$(basename "$ARTIFACT")"
-rclone copyto "$SUMFILE"  "${DRIVE_REMOTE}:${DRIVE_PATH}/$(basename "$SUMFILE")"
-log "Drive upload complete"
+FILE_BASENAME="pg_${DB_NAME}_${HOST_TAG}_${TS}.sql.gz"
+SUMTMP="$(mktemp -t pgsnap.sha256.XXXXXX)"
+
+# Build pg_dump command
+if [[ -n "${DB_PASS:-}" ]]; then export PGPASSWORD="$DB_PASS"; fi
+DUMP_CMD=(pg_dump --host="$DB_HOST" --port="$DB_PORT" --username="$DB_USER" \
+  --format=plain --clean --if-exists --no-owner $EXTRA_OPTS "$DB_NAME")
+
+# Stream to Drive via gdrive (requires DRIVE_FOLDER_ID)
+if [[ -z "${DRIVE_FOLDER_ID:-}" ]]; then
+  log "Missing DRIVE_FOLDER_ID (Google Drive folder ID)"; exit 2;
+fi
+
+# pg_dump | gzip | tee to checksum | upload to Drive (stdin)
+if command -v sha256sum >/dev/null 2>&1; then
+  "${DUMP_CMD[@]}" \
+    | gzip -9 \
+    | tee >( sha256sum | awk '{print $1}' | tee "$SUMTMP" >/dev/null ) \
+    | gdrive files upload --stdin --name "$FILE_BASENAME" --parent "$DRIVE_FOLDER_ID" --mime 'application/gzip' >/dev/null
+else
+  "${DUMP_CMD[@]}" \
+    | gzip -9 \
+    | tee >( shasum -a 256 | awk '{print $1}' | tee "$SUMTMP" >/dev/null ) \
+    | gdrive files upload --stdin --name "$FILE_BASENAME" --parent "$DRIVE_FOLDER_ID" --mime 'application/gzip' >/dev/null
+fi
+HASH="$(cat "$SUMTMP" 2>/dev/null || true)"
+rm -f "$SUMTMP" || true
+
+# Upload .sha256 as a separate small file
+printf "%s  %s\n" "$HASH" "$FILE_BASENAME" \
+  | gdrive files upload --stdin --name "${FILE_BASENAME}.sha256" --parent "$DRIVE_FOLDER_ID" --mime 'text/plain' >/dev/null
+log "Drive upload complete: $FILE_BASENAME"
 
 cleanup_old
 log "Pruned local backups older than ${RETENTION_DAYS} days"
 
-send_slack ":white_check_mark: *PG SNAPSHOT SUCCESS* on \`$HOST_TAG\`\nDB: \`$DB_NAME\`\nFile: \`$(basename "$ARTIFACT")\`\nSHA256: \`$(awk '{print $1}' "$SUMFILE")\`\nDrive: \`${DRIVE_REMOTE}:${DRIVE_PATH}\`"
+send_slack ":white_check_mark: *PG SNAPSHOT SUCCESS* on \`$HOST_TAG\`\nDB: \`$DB_NAME\`\nFile: \`$FILE_BASENAME\`\nSHA256: \`$HASH\`\nDrive Folder ID: \`${DRIVE_FOLDER_ID}\`"
 exit 0
