from rag.text_chunker import chunk_text


def test_chunk_text_returns_nonempty_chunks():
    text = "Paragraph one.\n\n" + ("word " * 500) + "\n\nParagraph two."
    chunks = chunk_text(text)
    assert len(chunks) > 1
    assert all(c.strip() for c in chunks)


def test_chunk_text_empty_input():
    assert chunk_text("") == []


def test_chunk_text_short_input_single_chunk():
    chunks = chunk_text("A short report with no need to split.")
    assert len(chunks) == 1
