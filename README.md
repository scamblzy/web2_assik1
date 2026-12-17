# Attendance Calculator

## Overview

Attendance Calculator is a web application that helps students calculate their attendance percentage and determine their attendance status based on attended sessions and excused absences.

The application provides automatic calculations, input validation, and attendance history.

## Features

- Calculate attendance percentage.
- Determine attendance status:
  - **Eligible** – 75% or higher.
  - **At Risk** – 70% or higher.
  - **Not Eligible** – below 70%.
- Calculate maximum allowed absences.
- Show how many additional sessions can be missed.
- Validate user input on both client and server sides.
- Save and display calculation history.

## Technologies Used

- Node.js
- JavaScript
- HTML
- CSS
- Built-in Node.js HTTP module
- JSON for data storage

## Project Structure

```text
assik1/
├── data/
│   └── history.json
├── lib/
│   ├── calculator.js
│   ├── http-utils.js
│   ├── storage.js
│   ├── validate.js
│   └── views.js
├── public/
│   ├── index.html
│   └── style.css
├── tests/
│   ├── calculator.test.js
│   └── validate.test.js
├── .gitignore
├── package.json
└── server.js
```

## Installation

1. Clone or download the repository.
2. Open the project directory in the terminal.
3. Install dependencies:

```bash
npm install
```

## Running the Application

Start the server:

```bash
npm start
```

Open the application in your browser:

```text
http://localhost:3000
```

## Running Tests

Run automated tests:

```bash
npm test
```

## How It Works

1. The user enters the total number of sessions.
2. The user enters attended sessions and excused absences.
3. The server validates the submitted data.
4. The calculator calculates the attendance percentage.
5. The application determines the attendance status.
6. The result is displayed and saved in the attendance history.

## Attendance Calculation

The attendance percentage is calculated using:

```text
Attendance (%) = (Attended Sessions / Counted Sessions) × 100
```

Where:

```text
Counted Sessions = Total Sessions - Excused Absences
```

## AI Usage

ChatGPT was used as an assistance tool during the project development.

It was used for:
- Helping with the visual design and formatting of the project.
- Assisting with writing and structuring the README documentation.

The application logic and project implementation were developed and reviewed by the student.

## Author

Rustam Yakubov

**Project:** Attendance Calculator
