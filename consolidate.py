#!/usr/bin/env python3
"""
Script to consolidate all Python files from a directory and its subdirectories
into a single file with headers indicating the original file paths.
"""

import os
import sys
from pathlib import Path

def consolidate_python_files(root_dir, output_file="codebase.py"):
    """
    Consolidate all Python files from root_dir and its subdirectories
    into a single output file.
    
    Args:
        root_dir (str): Root directory to search for Python files
        output_file (str): Path to the output file
    """
    
    # Convert to Path object for easier handling
    root_path = Path(root_dir).resolve()
    
    if not root_path.exists():
        print(f"Error: Directory '{root_dir}' does not exist.")
        return False
    
    if not root_path.is_dir():
        print(f"Error: '{root_dir}' is not a directory.")
        return False
    
    # Collect all Python files
    python_files = []
    for file_path in (list(root_path.rglob("*.tsx")) + list(root_path.rglob("*.ts"))):
        # Skip the output file if it's in the search path
        if file_path.name == output_file:
            continue
        python_files.append(file_path)
    
    if not python_files:
        print(f"No Python files found in '{root_dir}'")
        return False
    
    # Sort files for consistent output
    python_files.sort()
    
    print(f"Found {len(python_files)} Python files:")
    for file_path in python_files:
        print(f"  - {file_path.relative_to(root_path)}")
    
    # Write all files to the output file
    try:
        with open(output_file, 'w', encoding='utf-8') as outfile:
            # Write header
            outfile.write(f"""# Consolidated Python Codebase
# Generated on: {__import__('datetime').datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
# Root directory: {root_path}
# Total files: {len(python_files)}

""")
            
            for file_path in python_files:
                # Get relative path for header
                rel_path = file_path.relative_to(root_path)
                
                # Write file header
                outfile.write(f"\n\n# {'='*80}\n")
                outfile.write(f"# File: {rel_path}\n")
                outfile.write(f"# Path: {file_path}\n")
                outfile.write(f"# {'='*80}\n\n")
                
                # Read and write the file content
                try:
                    with open(file_path, 'r', encoding='utf-8') as infile:
                        content = infile.read()
                        outfile.write(content)
                        
                        # Ensure there's a newline at the end of the file
                        if not content.endswith('\n'):
                            outfile.write('\n')
                except Exception as e:
                    outfile.write(f"# ERROR: Could not read file: {e}\n")
                
                outfile.write(f"\n# End of file: {rel_path}\n")
        
        print(f"\nSuccessfully consolidated code to: {output_file}")
        print(f"Total size: {os.path.getsize(output_file)} bytes")
        return True
        
    except Exception as e:
        print(f"Error writing output file: {e}")
        return False

def main():
    """Main function to handle command line arguments."""
    
    # Default values
    root_dir = "."  # Current directory by default
    output_file = "codebase.tsx"
    
    # Parse command line arguments
    if len(sys.argv) > 1:
        root_dir = sys.argv[1]
    if len(sys.argv) > 2:
        output_file = sys.argv[2]
    
    print(f"Consolidating Python files from: {root_dir}")
    print(f"Output file: {output_file}")
    print("-" * 50)
    
    success = consolidate_python_files(root_dir, output_file)
    
    if not success:
        sys.exit(1)

if __name__ == "__main__":
    main()