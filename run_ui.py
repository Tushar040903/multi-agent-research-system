import uvicorn
import os

if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("Starting Multi-Agent Research Intelligence Web UI...")
    print("URL: http://127.0.0.1:8000")
    print("=" * 60 + "\n")
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
