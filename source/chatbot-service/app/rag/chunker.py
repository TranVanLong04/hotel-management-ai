import re
from typing import List, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter


class KnowledgeChunker:
    """Chia nhỏ các phần tài liệu DOCX thành các đoạn ngữ nghĩa (semantic chunks)
    kết hợp RecursiveCharacterTextSplitter theo Heading và phân quyền access_scope.
    """

    def __init__(
        self,
        chunk_size: int = 3000,
        chunk_overlap: int = 300,
        separators: List[str] = None,
        max_chars: int = None,
        overlap_chars: int = None,
    ):
        if max_chars is not None:
            chunk_size = max_chars
        if overlap_chars is not None:
            chunk_overlap = overlap_chars
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.separators = separators or [
            "\nChương ",
            "\nCâu hỏi ",
            "\nQ",
            "\n\n",
            "\n",
            " ",
        ]
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            separators=self.separators,
        )

    def chunk_sections(self, sections: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Xử lý từng section (theo Chương / Heading) và sinh ra danh sách chunks hoàn chỉnh."""
        chunks: List[Dict[str, Any]] = []

        for section in sections:
            h1 = section.get("h1", "").strip()
            h2 = section.get("h2", "").strip()
            h3 = section.get("h3", "").strip()

            # Xây dựng tiêu đề phân cấp chủ đề
            title_parts = [p for p in [h1, h2, h3] if p]
            full_title = " > ".join(title_parts) if title_parts else "Thông tin chung"

            # Xác định access_scope: public vs admin_internal
            access_scope = "public"
            combined_headings = f"{h1} {h2} {h3}".lower()
            if any(k in combined_headings for k in ["nội bộ", "admin", "quy trình quản trị", "dành riêng nhân viên", "bảo mật"]):
                access_scope = "admin_internal"

            # Gộp toàn bộ nội dung trong section
            raw_text = "\n\n".join(section.get("content", [])).strip()
            if not raw_text:
                continue

            # Tiền tố ngữ cảnh bắt buộc cho mỗi chunk
            context_prefix = f"【Chủ đề: {full_title}】\n"

            # Nếu nội dung nhỏ hơn chunk_size, giữ nguyên thành 1 chunk trọn vẹn
            if len(raw_text) <= self.chunk_size:
                chunks.append({
                    "section_title": full_title,
                    "access_scope": access_scope,
                    "chunk_content": f"{context_prefix}{raw_text}",
                    "metadata": {
                        "h1": h1,
                        "h2": h2,
                        "h3": h3,
                        "char_count": len(raw_text),
                        "source": "hotel_knowledge.docx",
                    },
                })
            else:
                # Nếu nội dung dài, chia nhỏ bằng RecursiveCharacterTextSplitter
                sub_chunks = self.splitter.split_text(raw_text)
                for sub in sub_chunks:
                    sub_text = sub.strip()
                    if not sub_text:
                        continue
                    chunks.append({
                        "section_title": full_title,
                        "access_scope": access_scope,
                        "chunk_content": f"{context_prefix}{sub_text}",
                        "metadata": {
                            "h1": h1,
                            "h2": h2,
                            "h3": h3,
                            "char_count": len(sub_text),
                            "source": "hotel_knowledge.docx",
                        },
                    })

        return chunks
