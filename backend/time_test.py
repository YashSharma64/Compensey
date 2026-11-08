import time
import logging
import asyncio

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

from app.schemas.compare import CompareRequest
from app.api.compare import compare_companies

async def main():
    req = CompareRequest(company_a="Zomato", company_b="Swiggy")
    
    print("--- RUN 1 ---")
    start = time.time()
    await compare_companies(req)
    print(f"Total time 1: {time.time() - start:.2f}s")
    
    print("--- RUN 2 (Should be cached) ---")
    start2 = time.time()
    await compare_companies(req)
    print(f"Total time 2: {time.time() - start2:.2f}s")

if __name__ == "__main__":
    asyncio.run(main())
