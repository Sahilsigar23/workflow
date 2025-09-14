#!/usr/bin/env python3

import asyncio
import sys
import traceback

async def test_backend():
    try:
        print("Testing database initialization...")
        from db.database import init_db
        await init_db()
        print("✓ Database initialized successfully")
        
        print("Testing workflow service imports...")
        from services.workflow_service import create_workflow, get_all_workflows
        print("✓ Workflow service imported successfully")
        
        print("Testing workflow router imports...")
        from api.routers.workflows import router
        print("✓ Workflow router imported successfully")
        
        print("Testing main app...")
        from main import app
        print("✓ Main app imported successfully")
        
        print("All tests passed! Backend should work.")
        
    except Exception as e:
        print(f"✗ Error: {e}")
        print("Full traceback:")
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(test_backend())
