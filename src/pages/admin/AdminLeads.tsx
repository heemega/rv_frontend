import { FormEvent, KeyboardEvent, useState } from "react";
import axios from "axios";
import { FiCheckSquare, FiDownload, FiSquare } from "react-icons/fi";

type GeneratedLeadKey =
  | "Name"
  | "Title"
  | "Company Name"
  | "Website"
  | "E-mail"
  | "Phone number"
  | "Location"
  | "Industry"
  | "Linkedin profile";

type GeneratedLead = { id: string } & Record<GeneratedLeadKey, string>;

const SENIORITY_OPTIONS = [
  "owner",
  "founder",
  "c_suite",
  "partner",
  "vp",
  "head",
  "director",
  "manager",
  "senior",
  "entry",
  "intern",
];

const CSV_HEADERS: GeneratedLeadKey[] = [
  "Name",
  "Title",
  "Company Name",
  "Website",
  "E-mail",
  "Phone number",
  "Location",
  "Industry",
  "Linkedin profile",
];

const escapeCsvValue = (value: string) => {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

const normalizeEntries = (value: string) =>
  value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);

type TagInputProps = {
  label: string;
  placeholder: string;
  values: string[];
  inputValue: string;
  onInputChange: (value: string) => void;
  onAdd: (values: string[]) => void;
  onRemove: (value: string) => void;
  required?: boolean;
};

const TagInput = ({
  label,
  placeholder,
  values,
  inputValue,
  onInputChange,
  onAdd,
  onRemove,
  required,
}: TagInputProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "," || event.key === "Tab") {
      event.preventDefault();
      if (!inputValue.trim()) return;
      onAdd(normalizeEntries(inputValue));
      onInputChange("");
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      onAdd(normalizeEntries(inputValue));
      onInputChange("");
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-2 rounded-lg border border-gray-300 p-2 focus-within:ring-2 focus-within:ring-blue-500">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-2 bg-blue-50 text-blue-800 px-2.5 py-1 rounded-full text-sm border border-blue-200"
          >
            {value}
            <button
              type="button"
              onClick={() => onRemove(value)}
              className="text-blue-600 hover:text-blue-800"
              aria-label={`Remove ${value}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="flex-1 min-w-[160px] px-2 py-1 outline-none text-sm"
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        Press Enter or comma to add items. Paste comma or line separated lists.
      </p>
    </div>
  );
};

const AdminLeads = () => {
  // Lead generation
  const [generatorForm, setGeneratorForm] = useState({
    titles: [] as string[],
    locations: [] as string[],
    titleInput: "",
    locationInput: "",
    includeSimilarTitles: true,
    numberOfLeads: 10,
    personSeniorities: [] as string[],
  });
  const [generatedLeads, setGeneratedLeads] = useState<GeneratedLead[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(
    new Set(),
  );
  const [generationLoading, setGenerationLoading] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generationMessage, setGenerationMessage] = useState<string | null>(
    null,
  );

  const handleGenerateLeads = async (event: FormEvent) => {
    event.preventDefault();
    setGenerationError(null);
    setGenerationMessage(null);
    setGenerationLoading(true);
    try {
      const token = localStorage.getItem("token");
      const payload = {
        titles: generatorForm.titles,
        locations: generatorForm.locations,
        include_similar_titles: generatorForm.includeSimilarTitles,
        numberOfLeads: generatorForm.numberOfLeads,
        person_seniorities: generatorForm.personSeniorities,
      };

      if (!payload.titles.length || !payload.locations.length) {
        setGenerationError("Please add at least one title and one location.");
        setGenerationLoading(false);
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/admin/leads/search`,
        payload,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );

      const returnedLeads = Array.isArray(response.data?.data)
        ? response.data.data
        : [];
      const normalizedLeads: GeneratedLead[] = returnedLeads.map(
        (lead: any, index: number) => {
          const idBase =
            lead?.id ||
            lead?.external_id ||
            lead?.["E-mail"] ||
            lead?.email ||
            lead?.linkedin_url ||
            lead?.["Linkedin profile"] ||
            `lead-${index}`;

          return {
            id: `${idBase}-${index}`,
            Name: lead?.Name ?? lead?.name ?? lead?.full_name ?? "",
            Title: lead?.Title ?? lead?.title ?? "",
            "Company Name":
              lead?.["Company Name"] ??
              lead?.company_name ??
              lead?.company ??
              "",
            Website: lead?.Website ?? "",
            "E-mail": lead?.["E-mail"] ?? lead?.email ?? "",
            "Phone number": lead?.["Phone number"] ?? lead?.phone ?? "",
            Location: lead?.Location ?? "",
            Industry: lead?.Industry ?? "",
            "Linkedin profile":
              lead?.["Linkedin profile"] ?? lead?.linkedin_url ?? "",
          };
        },
      );

      setGeneratedLeads(normalizedLeads);
      setSelectedLeadIds(new Set(normalizedLeads.map((lead) => lead.id)));
      setGenerationMessage(
        `Generated ${normalizedLeads.length} leads. All have been selected for download.`,
      );
    } catch (error: any) {
      console.error("Error generating leads:", error);
      const message =
        error.response?.data?.message ||
        error.response?.data?.errorMessage ||
        error.message ||
        "Unable to generate leads right now.";
      setGenerationError(message);
    } finally {
      setGenerationLoading(false);
    }
  };

  const toggleSeniority = (value: string) => {
    setGeneratorForm((prev) => {
      const exists = prev.personSeniorities.includes(value);
      const nextSeniorities = exists
        ? prev.personSeniorities.filter((item) => item !== value)
        : [...prev.personSeniorities, value];
      return { ...prev, personSeniorities: nextSeniorities };
    });
  };

  const toggleLeadSelection = (id: string) => {
    setSelectedLeadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!generatedLeads.length) return;
    if (selectedLeadIds.size === generatedLeads.length) {
      setSelectedLeadIds(new Set());
    } else {
      setSelectedLeadIds(new Set(generatedLeads.map((lead) => lead.id)));
    }
  };

  const downloadSelected = () => {
    if (!generatedLeads.length) {
      setGenerationError("Generate leads before downloading.");
      return;
    }

    const leadsToExport = generatedLeads.filter((lead) =>
      selectedLeadIds.has(lead.id),
    );
    if (!leadsToExport.length) {
      setGenerationError("Select at least one lead to download.");
      return;
    }

    const csvRows = [
      CSV_HEADERS.join(","),
      ...leadsToExport.map((lead) =>
        CSV_HEADERS.map((header) => escapeCsvValue(lead[header])).join(","),
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "generated-leads.csv";
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const allGeneratedSelected =
    generatedLeads.length > 0 && selectedLeadIds.size === generatedLeads.length;
  const partiallySelected =
    selectedLeadIds.size > 0 && selectedLeadIds.size < generatedLeads.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-gray-800">
          Generate CSV Leads
        </h1>
        <p className="text-gray-600">
          Provide search parameters, review the generated leads, select the ones
          you need, and download them as a CSV.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <form
          onSubmit={handleGenerateLeads}
          className="bg-white p-6 rounded-lg shadow-md space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Search parameters
              </h2>
              <p className="text-sm text-gray-500">
                Comma or line separated values work for titles and locations.
              </p>
            </div>
            <button
              type="submit"
              disabled={generationLoading}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-md shadow disabled:opacity-60"
            >
              {generationLoading ? "Generating..." : "Generate"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <TagInput
              label="Titles"
              placeholder="Type a title and press Enter (e.g. VP Sales)"
              values={generatorForm.titles}
              inputValue={generatorForm.titleInput}
              onInputChange={(value) =>
                setGeneratorForm((prev) => ({ ...prev, titleInput: value }))
              }
              onAdd={(items) =>
                setGeneratorForm((prev) => ({
                  ...prev,
                  titles: Array.from(new Set([...prev.titles, ...items])),
                }))
              }
              onRemove={(value) =>
                setGeneratorForm((prev) => ({
                  ...prev,
                  titles: prev.titles.filter((item) => item !== value),
                }))
              }
              required
            />

            <TagInput
              label="Locations"
              placeholder="Type a location and press Enter (e.g. San Francisco)"
              values={generatorForm.locations}
              inputValue={generatorForm.locationInput}
              onInputChange={(value) =>
                setGeneratorForm((prev) => ({ ...prev, locationInput: value }))
              }
              onAdd={(items) =>
                setGeneratorForm((prev) => ({
                  ...prev,
                  locations: Array.from(new Set([...prev.locations, ...items])),
                }))
              }
              onRemove={(value) =>
                setGeneratorForm((prev) => ({
                  ...prev,
                  locations: prev.locations.filter((item) => item !== value),
                }))
              }
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of leads
                </label>
                <input
                  type="number"
                  min={1}
                  value={generatorForm.numberOfLeads}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setGeneratorForm((prev) => ({
                      ...prev,
                      numberOfLeads:
                        Number.isFinite(value) && value > 0 ? value : 1,
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the number of leads to generate.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Include similar titles
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setGeneratorForm((prev) => ({
                        ...prev,
                        includeSimilarTitles: !prev.includeSimilarTitles,
                      }))
                    }
                    className={`px-3 py-2 rounded-lg border transition ${
                      generatorForm.includeSimilarTitles
                        ? "bg-green-50 border-green-200 text-green-700"
                        : "bg-gray-50 border-gray-200 text-gray-700"
                    }`}
                  >
                    {generatorForm.includeSimilarTitles
                      ? "Yes, include"
                      : "No, exact titles"}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Person seniority
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SENIORITY_OPTIONS.map((option) => {
                  const isSelected =
                    generatorForm.personSeniorities.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleSeniority(option)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition ${
                        isSelected
                          ? "bg-blue-50 border-blue-200 text-blue-700"
                          : "bg-white border-gray-200 text-gray-700"
                      }`}
                    >
                      <span className="capitalize">
                        {option.replace(/_/g, " ")}
                      </span>
                      {isSelected ? <FiCheckSquare /> : <FiSquare />}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Leave empty for any seniority.
              </p>
            </div>
          </div>
        </form>

        <div className="bg-white p-6 rounded-lg shadow-md xl:col-span-2">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Generated leads
              </h2>
              <p className="text-sm text-gray-500">
                Select the rows you want and download them as a CSV once ready.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleSelectAll}
                disabled={!generatedLeads.length}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                {allGeneratedSelected ? "Deselect all" : "Select all"}
              </button>
              <button
                type="button"
                onClick={downloadSelected}
                disabled={generationLoading || !generatedLeads.length}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-md shadow flex items-center gap-2 disabled:opacity-60"
              >
                <FiDownload />
                Download CSV
              </button>
            </div>
          </div>

          {generationError && (
            <div className="mb-3 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3">
              {generationError}
            </div>
          )}
          {generationMessage && (
            <div className="mb-3 rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3">
              {generationMessage}
            </div>
          )}

          {generationLoading ? (
            <div className="text-center py-10 text-gray-600">
              Generating leads...
            </div>
          ) : generatedLeads.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No generated leads yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={allGeneratedSelected}
                          ref={(input) => {
                            if (input) input.indeterminate = partiallySelected;
                          }}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </div>
                    </th>
                    {CSV_HEADERS.map((header) => (
                      <th
                        key={header}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {generatedLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.has(lead.id)}
                          onChange={() => toggleLeadSelection(lead.id)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </td>
                      {CSV_HEADERS.map((header) => (
                        <td
                          key={header}
                          className="px-4 py-3 whitespace-nowrap text-sm text-gray-700"
                        >
                          {lead[header] || "N/A"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLeads;
