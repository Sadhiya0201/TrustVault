
import { useEffect, useRef, useState } from "react";
import "./DocumentViewer.css";
import {
  Archive as ArchiveIcon,
  AlertCircle,
  Download,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  X,
} from "lucide-react";

import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import {
  DocxEditorViewer,
  useDocxEditor,
} from "@extend-ai/react-docx";

import { ReactPptxViewer } from "@extend-ai/react-pptx";
import "@extend-ai/react-pptx/styles.css";

import * as XLSX from "xlsx";
import Papa from "papaparse";
import { Archive } from "libarchive.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

Archive.init({
  workerUrl: "/libarchive/worker-bundle.js",
});

const API = "/api";

const supportedExtensions = new Set([
  "pdf", "txt", "rtf", "docx", "odt",
  "csv", "xlsx", "ods",
  "pptx", "odp",
  "jpg", "jpeg", "png", "gif", "webp", "bmp",
  "zip", "7z", "rar",
  "json", "xml",
]);

function getExtension(filename = "") {
  return filename.split(".").pop()?.toLowerCase() || "";
}

function formatBytes(bytes = 0) {
  if (!Number.isFinite(Number(bytes))) return "Unknown size";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ViewerError({ message }) {
  return (
    <div className="viewer-message viewer-error">
      <AlertCircle size={22} />
      <p>{message}</p>
    </div>
  );
}

function ViewerLoading({ message = "Preparing preview..." }) {
  return (
    <div className="viewer-message">
      <LoaderCircle className="viewer-spinner" size={26} />
      <p>{message}</p>
    </div>
  );
}

function TextPreview({ blob, extension }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadText() {
      try {
        const text = await blob.text();
        let result = text;

        if (extension === "json") {
          try {
            result = JSON.stringify(JSON.parse(text), null, 2);
          } catch {
            throw new Error("This JSON file contains invalid data.");
          }
        }

        if (extension === "rtf") {
          result = text
            .replace(/\\'[0-9a-f]{2}/gi, "")
            .replace(/\\par[d]?/gi, "\n")
            .replace(/\\tab/gi, "\t")
            .replace(/\\[a-z]+-?\d* ?/gi, "")
            .replace(/[{}]/g, "")
            .replace(/\\([{}\\])/g, "$1")
            .trim();
        }

        if (active) setContent(result);
      } catch (err) {
        if (active) setError(err.message || "Unable to read this file.");
      }
    }

    loadText();

    return () => {
      active = false;
    };
  }, [blob, extension]);

  if (error) return <ViewerError message={error} />;

  return content === "" ? (
    <ViewerLoading message="Reading file..." />
  ) : (
    <pre className="viewer-text-content">{content}</pre>
  );
}

function ImagePreview({ blob }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  if (!url) return <ViewerLoading />;

  return (
    <div className="viewer-image-container">
      <img src={url} alt="Document preview" />
    </div>
  );
}

function PdfPreview({ blob }) {
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    let pdfDocument;

    async function loadPdf() {
      try {
        const data = await blob.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data });

        pdfDocument = await loadingTask.promise;

        if (active) {
          setPageCount(pdfDocument.numPages);
          setLoading(false);
        }
      } catch {
        if (active) {
          setError("Unable to open this PDF. The file may be damaged or unsupported.");
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      active = false;
      if (pdfDocument) pdfDocument.destroy();
    };
  }, [blob]);

  useEffect(() => {
    if (!pageCount || !containerRef.current) return;

    let active = true;
    const pdfPages = [];

    async function renderPages() {
      try {
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
          if (!active) return;

          const page = await pdfPagesDocument.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1.35 });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({
            canvasContext: context,
            viewport,
          }).promise;

          if (!active) return;

          const wrapper = document.createElement("div");
          wrapper.className = "viewer-pdf-page";
          wrapper.appendChild(canvas);
          containerRef.current?.appendChild(wrapper);
        }
      } catch {
        if (active) {
          setError("Some PDF pages could not be rendered.");
        }
      }
    }

    let pdfPagesDocument;

    async function getDocument() {
      try {
        pdfPagesDocument = await pdfjsLib.getDocument({
          data: await blob.arrayBuffer(),
        }).promise;

        if (active) await renderPages();
      } catch {
        if (active) setError("Unable to render the PDF pages.");
      }
    }

    getDocument();

    return () => {
      active = false;
      if (pdfPagesDocument) pdfPagesDocument.destroy();
    };
  }, [blob, pageCount]);

  if (error) return <ViewerError message={error} />;
  if (loading) return <ViewerLoading message="Loading PDF pages..." />;

  return (
    <div className="viewer-pdf-container" ref={containerRef}>
      <p className="viewer-page-count">{pageCount} page(s)</p>
    </div>
  );
}

function DocxPreview({ blob, filename }) {
  const editor = useDocxEditor({ useWorker: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function importDocument() {
      try {
        const file = new File([blob], filename, {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });

        await editor.importDocxFile(file);

        if (active) setLoading(false);
      } catch {
        if (active) {
          setError("Unable to display this document. It may be damaged or use unsupported formatting.");
          setLoading(false);
        }
      }
    }

    importDocument();

    return () => {
      active = false;
    };
  }, [blob, filename, editor]);

  if (error) return <ViewerError message={error} />;
  if (loading) return <ViewerLoading message="Opening document..." />;

  return (
    <div className="viewer-docx-container">
      <DocxEditorViewer editor={editor} mode="read-only" />
    </div>
  );
}

function PresentationPreview({ blob, extension }) {
  const [error, setError] = useState("");

  if (error) return <ViewerError message={error} />;

  return (
    <div className="viewer-presentation-container">
      <ReactPptxViewer
        source={blob}
        defaultZoom="fit-width"
        showToolbar
        showThumbnails
        showNotes={false}
        showDiagnostics={false}
        onError={(err) => {
          setError(err?.message || "Unable to display this presentation.");
        }}
      />
      {extension === "odp" && (
        <p className="viewer-notice">
          ODP preview support is experimental. Some formatting may differ from the original.
        </p>
      )}
    </div>
  );
}

function SpreadsheetPreview({ blob, extension }) {
  const [workbook, setWorkbook] = useState(null);
  const [sheetName, setSheetName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWorkbook() {
      try {
        let result;

        if (extension === "csv") {
          const text = await blob.text();
          const parsed = Papa.parse(text, {
            skipEmptyLines: true,
          });

          if (parsed.errors.length) {
            throw new Error("Unable to parse this CSV file.");
          }

          const sheet = XLSX.utils.aoa_to_sheet(parsed.data);
          result = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(result, sheet, "CSV Data");
        } else {
          const data = await blob.arrayBuffer();
          result = XLSX.read(data, {
            type: "array",
            cellDates: true,
          });
        }

        if (active) {
          setWorkbook(result);
          setSheetName(result.SheetNames[0] || "");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to read this spreadsheet.");
        }
      }
    }

    loadWorkbook();

    return () => {
      active = false;
    };
  }, [blob, extension]);

  if (error) return <ViewerError message={error} />;
  if (!workbook) return <ViewerLoading message="Reading spreadsheet..." />;

  const sheet = workbook.Sheets[sheetName];

  const rows = sheet
    ? XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        raw: false,
        defval: "",
      }).slice(0, 500)
    : [];

  return (
    <div className="viewer-spreadsheet">
      <div className="viewer-sheet-tabs">
        {workbook.SheetNames.map((name) => (
          <button
            key={name}
            type="button"
            className={sheetName === name ? "active" : ""}
            onClick={() => setSheetName(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="viewer-table-wrapper">
        <table>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.slice(0, 30).map((cell, cellIndex) => (
                  <td key={cellIndex}>{String(cell ?? "")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="viewer-notice">
        Preview limited to the first 500 rows and 30 columns per sheet.
      </p>
    </div>
  );
}

function ArchivePreview({ blob, filename }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [encrypted, setEncrypted] = useState(false);

  useEffect(() => {
    let active = true;
    let reader;

    async function inspectArchive() {
      try {
        const file = new File([blob], filename);
        reader = await Archive.open(file);

        const encryptionStatus = await reader.hasEncryptedData();
        const entries = await reader.getFilesArray();

        if (active) {
          setEncrypted(encryptionStatus === true);
          setFiles(
            entries.map((entry) => ({
              path: entry.path,
              name: entry.file.name,
              size: entry.file.size,
            }))
          );
          setLoading(false);
        }
      } catch {
        if (active) {
          setError("Unable to inspect this archive. It may be damaged, encrypted, or unsupported.");
          setLoading(false);
        }
      }
    }

    inspectArchive();

    return () => {
      active = false;
      if (reader) reader.close().catch(() => {});
    };
  }, [blob, filename]);

  if (error) return <ViewerError message={error} />;
  if (loading) return <ViewerLoading message="Inspecting archive contents..." />;

  return (
    <div className="viewer-archive">
      <div className="viewer-notice">
        <ArchiveIcon size={18} />
        <span>
          This is a safe, view-only archive listing. Files are not extracted or executed.
        </span>
      </div>

      {encrypted && (
        <p className="viewer-notice">
          This archive contains encrypted data. Some entries may not be accessible.
        </p>
      )}

      {files.length === 0 ? (
        <p>No archive entries were found.</p>
      ) : (
        <div className="viewer-archive-list">
          {files.map((file, index) => (
            <div className="viewer-archive-item" key={`${file.path}-${index}`}>
              <FileText size={18} />
              <span>{file.path || file.name}</span>
              <small>{formatBytes(file.size)}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FormatPreview({ blob, filename, extension }) {
  if (extension === "pdf") return <PdfPreview blob={blob} />;

  if (["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(extension)) {
    return <ImagePreview blob={blob} />;
  }

  if (["docx", "odt"].includes(extension)) {
    return <DocxPreview key={filename} blob={blob} filename={filename} />;
  }

  if (["pptx", "odp"].includes(extension)) {
    return <PresentationPreview blob={blob} extension={extension} />;
  }

  if (["csv", "xlsx", "ods"].includes(extension)) {
    return <SpreadsheetPreview blob={blob} extension={extension} />;
  }

  if (["zip", "7z", "rar"].includes(extension)) {
    return <ArchivePreview blob={blob} filename={filename} />;
  }

  if (["txt", "rtf", "json", "xml"].includes(extension)) {
    return <TextPreview blob={blob} extension={extension} />;
  }

  return <ViewerError message="This file format is not supported for preview." />;
}

export default function DocumentViewer({ document, onClose }) {
  const [blob, setBlob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const filename = document?.original_filename || "Document";
  const extension = getExtension(filename);

  useEffect(() => {
    let active = true;

    async function loadDocument() {
      try {
        if (!document?.id) {
          throw new Error("Document information is missing.");
        }

        if (!supportedExtensions.has(extension)) {
          throw new Error("This file format is not supported.");
        }

        const response = await fetch(
          `${API}/documents/${document.id}/view`,
          { credentials: "include" }
        );

        if (!response.ok) {
          let message = "Unable to load this document.";

          try {
            const result = await response.json();
            message = result.message || message;
          } catch {
            // Keep the default error message.
          }

          throw new Error(message);
        }

        const fileBlob = await response.blob();

        if (active) {
          setBlob(fileBlob);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "An error occurred while loading the document.");
          setLoading(false);
        }
      }
    }

    loadDocument();

    return () => {
      active = false;
    };
  }, [document?.id, extension]);

  return (
    <div className="document-viewer-overlay">
      <section className="document-viewer-window">
        <header className="document-viewer-header">
          <div className="document-viewer-title">
            {["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(extension) ? (
              <ImageIcon size={20} />
            ) : (
              <FileText size={20} />
            )}

            <div>
              <h2>{filename}</h2>
              <span>Secure document preview · {extension.toUpperCase()}</span>
            </div>
          </div>

          <button
            type="button"
            className="document-viewer-close"
            onClick={onClose}
            aria-label="Close document preview"
          >
            <X size={22} />
          </button>
        </header>

        <main className="document-viewer-body">
          {loading && <ViewerLoading message="Loading your secure document..." />}
          {error && <ViewerError message={error} />}

          {!loading && !error && blob && (
            <FormatPreview
              blob={blob}
              filename={filename}
              extension={extension}
            />
          )}
        </main>
      </section>
    </div>
  );
}
