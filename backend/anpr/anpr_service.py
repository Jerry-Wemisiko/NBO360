import sys
import cv2
import pytesseract

while True:
    image_path = sys.stdin.readline().strip()
    if not image_path:
        continue
    
    # ANPR processing logic here
    img = cv2.imread(image_path)
    # ... (rest of your ANPR code)
    print(f"Detected plate: ABC123")  # Example output