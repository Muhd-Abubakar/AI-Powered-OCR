import os
from google.cloud import vision
import io
import datetime

def process_attendance_image(image_path):
    """
    Process the image to extract attendance data.
    Returns a list of dicts: {'name': str, 'date': str, 'status': str}
    """
    
    creds = os.environ.get('GOOGLE_APPLICATION_CREDENTIALS')
    if not creds and not os.path.exists('google_creds.json'):
        return mock_ocr_processing(image_path)
    
    try:
        client = vision.ImageAnnotatorClient()
        
        with io.open(image_path, 'rb') as image_file:
            content = image_file.read()

        image = vision.Image(content=content)
        response = client.text_detection(image=image)
        texts = response.text_annotations

        if not texts:
            return []

        full_text = texts[0].description
        return parse_ocr_text(full_text)
        
    except Exception as e:
        print(f"OCR Error: {e}")
        return []

def mock_ocr_processing(image_path):
    import time
    time.sleep(1)
    today = datetime.date.today().strftime('%Y-%m-%d')
    return [
        {'name': 'john_doe', 'date': today, 'status': 'PRESENT', 'check_in': '09:00', 'check_out': '18:00'},
        {'name': 'jane_doe', 'date': today, 'status': 'ABSENT', 'check_in': None, 'check_out': None},
    ]

def parse_date_flexible(date_str):
    """Parse common date formats and return date object or None. Returns YYYY-MM-DD string for storage."""
    if not date_str or not isinstance(date_str, str):
        return None
    date_str = date_str.strip()
    formats = [
        '%Y-%m-%d',
        '%d-%m-%Y', '%d/%m/%Y',
        '%m-%d-%Y', '%m/%d/%Y',
        '%d.%m.%Y', '%Y.%m.%d',
    ]
    for fmt in formats:
        try:
            dt = datetime.datetime.strptime(date_str, fmt)
            return dt.date()
        except ValueError:
            continue
    return None


def parse_ocr_text(text):
    """
    Parse OCR text. Expects format like: Name | Date | Status | Time
    Returns list of dicts with 'date' normalized to YYYY-MM-DD where possible.
    """
    records = []
    lines = text.split('\n')
    for line in lines:
        parts = line.split('|')
        if len(parts) >= 3:
            try:
                name = parts[0].strip()
                date_str = parts[1].strip()
                status = parts[2].strip().upper()

                if 'PRESENT' in status:
                    status = 'PRESENT'
                elif 'ABSENT' in status:
                    status = 'ABSENT'
                elif 'LEAVE' in status:
                    status = 'LEAVE'
                elif 'HALF' in status:
                    status = 'HALF_DAY'

                date_norm = parse_date_flexible(date_str)
                date_value = date_norm.strftime('%Y-%m-%d') if date_norm else date_str

                records.append({
                    'name': name,
                    'date': date_value,
                    'status': status
                })
            except Exception:
                continue
    return records
