from io import BytesIO
from docx import Document
from pypdf import PdfReader

def extract_text(content: bytes, filename: str) -> str:
    """Extract text from a PDF or DOCX file."""
    stream = BytesIO(content)

    if filename.endswith(".pdf"):
        reader = PdfReader(stream)
        return "\n".join(page.extract_text() or "" for page in reader.pages)

    if filename.endswith(".docx"):
        document = Document(stream)
        return "\n".join(paragraph.text for paragraph in document.paragraphs)

    raise ValueError("Unsupported file format. Use PDF or DOCX.")
