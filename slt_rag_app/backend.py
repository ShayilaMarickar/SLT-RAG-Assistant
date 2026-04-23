from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_ollama import ChatOllama
from langchain_classic.chains import RetrievalQA

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    question: str

llm = ChatOllama(model="llama3.2", temperature=0.2)

qa_chain = None
rag_available = False

try:
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    vectordb = FAISS.load_local("faiss_index", embeddings, allow_dangerous_deserialization=True)
    retriever = vectordb.as_retriever(search_kwargs={"k": 3})
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True
    )
    rag_available = True
    print("RAG mode enabled")
except Exception as e:
    print("Chroma failed to load. Falling back to plain Ollama mode.")
    print("Error:", e)

@app.get("/")
def root():
    return {
        "status": "SLT RAG API is running",
        "rag_available": rag_available
    }

@app.post("/ask")
def ask(query: Query):
    if rag_available and qa_chain is not None:
        result = qa_chain.invoke({"query": query.question})
        return {
            "answer": result["result"],
            "sources": [doc.metadata.get("source", "unknown") for doc in result["source_documents"]]
        }

    result = llm.invoke(query.question)
    return {
        "answer": result.content if hasattr(result, "content") else str(result),
        "sources": []
    }