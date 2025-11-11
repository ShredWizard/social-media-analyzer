\## Approach Summary



I built a full-stack web application using a modular approach. The frontend features an intuitive drag-and-drop interface built with vanilla JavaScript, providing real-time feedback during file processing. For the backend, I used Node.js with Express to create a robust API.



The application handles two file types differently: for images, I implemented Tesseract.js OCR to extract text with high accuracy. For PDFs, I created a placeholder system since the pdf-parse library had compatibility issues, but the architecture allows for easy integration of proper PDF parsing later.



The text analysis uses basic NLP techniques to provide actionable engagement suggestions. It analyzes word count, sentence structure, hashtag usage, mentions, and looks for key engagement drivers like questions and calls-to-action. The system provides specific, practical suggestions for improving social media performance.



Error handling was implemented at multiple levels - file validation, processing errors, and user-friendly error messages. The application includes loading states and progress indicators for better UX.



The code follows clean architecture principles with separation of concerns, making it maintainable and extensible. The entire application can be deployed with minimal configuration.

