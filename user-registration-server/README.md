# User Registration Server

This project is a simple Node.js application that handles user registration. It uses Express for the server framework and connects to a database to store user information.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [License](#license)

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd user-registration-server
   ```

3. Install the dependencies:
   ```
   npm install
   ```

## Usage

To start the server, run the following command:
```
npm start
```

The server will run on `http://localhost:3000` by default.

## API Endpoints

### Register User

- **Endpoint:** `/api/register`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string"
  }
  ```
- **Response:**
  - **201 Created:** User successfully registered.
  - **400 Bad Request:** Validation errors or user already exists.

## License

This project is licensed under the MIT License.