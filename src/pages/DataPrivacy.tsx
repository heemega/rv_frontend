import { useState, useEffect } from "react";
import { Footer } from "../components/getStarted/Footer";
import Header from "../components/getStarted/Header";
import { Document, Page, pdfjs } from "react-pdf";
// import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import "react-pdf/dist/Page/AnnotationLayer.css";
import terms from "../assets/docs/PRIVACY POLICY LeadRep AI.pdf";

// Configure PDF worker (required)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const DataPrivacy = () => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageWidth, setPageWidth] = useState<number>(800);

  // Handle window resize and initial width calculation
  useEffect(() => {
    const handleResize = () => {
      // Calculate width based on screen size with proper margins
      const newWidth = Math.min(
        window.innerWidth - 40, // 20px padding on each side
        800 // Maximum width
      );
      setPageWidth(newWidth);
    };

    // Set initial width
    handleResize();

    // Add event listener for window resize
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };
  return (
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex-1 overflow-auto bg-gray-50 px-2 sm:px-4">
        <div className="mx-auto" style={{ maxWidth: `${pageWidth}px` }}>
          <Document
            file={terms}
            loading={
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            }
            error={
              <div className="text-center p-8">
                <div className="text-red-500 mb-4">Failed to load PDF.</div>
                <a
                  href={terms}
                  download
                  className="text-blue-500 hover:underline"
                >
                  Download PDF instead
                </a>
              </div>
            }
            onLoadSuccess={onDocumentLoadSuccess}
            externalLinkTarget="_blank"
          >
            {numPages &&
              Array.from(new Array(numPages), (_, index) => (
                <div key={`page_${index + 1}`} className="mb-6 sm:mb-4">
                  <div className="p-1 bg-white rounded-lg shadow-sm">
                    <Page
                      pageNumber={index + 1}
                      width={pageWidth}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={
                        <div className="flex justify-center items-center h-64">
                          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      }
                    />
                  </div>
                  <div className="text-center text-xs sm:text-sm text-gray-500 mt-2">
                    Page {index + 1} of {numPages}
                  </div>
                </div>
              ))}
          </Document>
        </div>
      </div>

      <Footer />
    </div>
  );
};
