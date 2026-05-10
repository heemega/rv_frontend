// Stage.tsx
import React, { useState } from "react";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FiPlus, FiX } from "react-icons/fi";
import { Deal, DealCard } from "./Card";

export type StageData = {
  id: string;
  name: string;
  color?: string;
  probability?: number;
};

const ColumnHeader: React.FC<{
  title: string;
  count?: number;
  onBack?: () => void;
  onAdd?: () => void;
  onDelete?: () => void;
  onRename?: (newTitle: string) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}> = ({ title, count = 0, onAdd, onDelete, onRename, dragHandleProps }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(title);

  return (
    <div className="flex items-center justify-between px-3 py-2">
      <div className="flex items-center gap-2">
        {editing ? (
          <input
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={() => {
              setEditing(false);
              onRename?.(val.trim() || title);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setEditing(false);
                onRename?.(val.trim() || title);
              } else if (e.key === "Escape") {
                setVal(title);
                setEditing(false);
              }
            }}
            className="w-40 rounded border border-slate-300 px-2 py-1 text-sm"
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-left text-sm font-semibold text-slate-800"
            title="Rename stage"
          >
            {title} <span className="text-slate-400">{count}</span>
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 text-slate-500">
        <div
          className="cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100"
          title="Drag to reorder"
          {...dragHandleProps}
        >
          ::
        </div>
        <button className="p-1.5 hover:bg-slate-100 rounded" onClick={onAdd}>
          <FiPlus className="h-4 w-4" />
        </button>
        <button className="p-1.5 hover:bg-slate-100 rounded" onClick={onDelete}>
          <FiX className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

function SortableCard({
  deal,
  maskPII = false,
  index,
  stageId,
  onDelete,
  onEdit,
  onMessage,
  onMail,
  stageProbability,
}: {
  deal: Deal;
  maskPII?: boolean;
  index: number;
  stageId: string;
  onDelete?: () => void;
  onEdit?: () => void;
  onMessage?: () => void;
  onMail?: () => void;
  stageProbability?: number;
}) {
  const id = `${stageId}-${index}`;
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id,
      data: { type: "card", stageId, index }, // ✅ use object
    });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <DealCard
        deal={deal}
        maskPII={maskPII}
        onDelete={onDelete}
        onEdit={onEdit}
        onMessage={onMessage}
        onMail={onMail}
        stageProbability={stageProbability}
      />
    </div>
  );
}

const StageColumn: React.FC<{
  data: StageData;
  deals: Deal[];
  maskPII?: boolean;
  onRenameStage?: (id: string, title: string) => void;
  onAddLead?: (stageId: string) => void;
  onDeleteStage?: (stageId: string) => void;
  onDeleteDeal?: (deal: Deal) => void;
  onEditDeal?: (deal: Deal) => void;
  onOpenNotes?: (deal: Deal) => void;
  onOpenMail?: (deal: Deal) => void;
}> = ({
  data,
  deals,
  maskPII = false,
  onRenameStage,
  onAddLead,
  onDeleteStage,
  onDeleteDeal,
  onEditDeal,
  onOpenNotes,
  onOpenMail,
}) => {
  const items = deals.map((_, i) => `${data.id}-${i}`);
  const { setNodeRef, isOver, attributes, listeners, transform, transition } =
    useSortable({
      id: data.id,
      data: { type: "column", stageId: data.id },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`w-72 shrink-0 rounded-2xl p-2 ring-1 ring-slate-200/50 flex flex-col ${
        isOver ? "bg-emerald-50" : "bg-slate-50"
      }`}
    >
      <ColumnHeader
        title={data.name}
        count={deals.length}
        onRename={(t) => onRenameStage?.(data.id, t)}
        onAdd={() => onAddLead?.(data.id)}
        onDelete={() => onDeleteStage?.(data.id)}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
      <div className="p-2 space-y-3 min-h-[80px] max-h-[60vh] overflow-y-auto">
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {deals.map((d, i) => (
            <SortableCard
              key={`${data.id}-${i}`}
              maskPII={maskPII}
              deal={d}
              index={i}
              stageId={data.id}
              onDelete={() => onDeleteDeal?.(d)}
              onEdit={() => onEditDeal?.(d)}
              onMessage={() => onOpenNotes?.(d)}
              onMail={() => onOpenMail?.(d)}
              stageProbability={data.probability}
            />
          ))}
        </SortableContext>
        {deals.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
            Drop a deal here
          </div>
        )}
      </div>
    </div>
  );
};

export default StageColumn;
