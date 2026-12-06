# Online Judge Platform

A LeetCode-style online coding platform where users can write code,
submit solutions, and receive execution results through an asynchronous
job-processing system.

The project is built around a simple but scalable architecture: the
frontend sends submissions to a primary backend, the backend stores each
submission and places a job in a queue, and worker processes pick up
queued jobs to execute code in isolated child processes. Once execution
is complete, the result is written back to the database so the frontend
can retrieve the latest submission status and output.

![alt text](image.png)

## Architecture

``` mermaid
flowchart LR
    A[Frontend / Code Editor] -->|Submit code| B[Primary Backend]
    B -->|Save submission| C[(Database)]
    B -->|Push job| D[(Redis Queue)]
    D --> E[Worker 1]
    D --> F[Worker 2]
    E --> G[Code Execution Pool]
    F --> H[Code Execution Pool]
    G -->|Spawn child process| I[Run submitted code]
    H -->|Spawn child process| J[Run submitted code]
    I -->|Execution result| C
    J -->|Execution result| C
    C -->|Status and output| A
```

### 1. Frontend --- Code Editor

The frontend is where users interact with the platform.

-   Provides a code editor for writing solutions.
-   Allows users to select a programming language.
-   Sends the source code and selected language to the backend when a
    submission is made.
-   Uses the submission ID returned by the backend to retrieve the
    submission's current status and output.

The editor currently supports language modes for **C++**,
**JavaScript**, and **Python**.

### 2. Primary Backend --- API and Submission Management

The primary backend acts as the entry point for frontend requests. It is
responsible for authentication, validating requests, creating submission
records, and adding execution jobs to the queue.

Its submission flow is:

1.  Receive the submitted code and language from the frontend.
2.  Identify the authenticated user from the JWT bearer token.
3.  Create a submission record in the database with its initial status.
4.  Push a job containing the submission ID, code, and language into the
    Redis queue.
5.  Return the submission ID and initial status to the frontend.

The backend does not need to execute every submitted program inside the
API request itself. Instead, it delegates execution to background
workers. This keeps the request-handling layer separate from the more
resource-intensive code execution work.

### 3. Redis --- Job Queue

Redis is used as the communication layer between the primary backend and
the worker processes.

When a user submits code, the backend pushes a job into the queue.
Workers consume jobs from this queue and process them asynchronously.

A job contains the information required to execute a submission, such
as:

-   `submissionId`
-   `code`
-   `language`

This queue-based approach allows the backend to accept submissions
without waiting for code execution to finish. It also makes it possible
to run multiple workers that process queued jobs.

### 4. Workers --- Background Job Processing

Workers run separately from the primary API server. Each worker listens
for available jobs in the Redis queue.

When a worker receives a job, it:

1.  Reads the submission details from the job.
2.  Passes the code and language to the code execution pool.
3.  Waits for the execution result.
4.  Updates the corresponding database record with the result, output,
    and final status.

Multiple workers can process different jobs, allowing submissions to be
handled concurrently.

### 5. Code Execution Pool --- Child Processes

The code execution pool is responsible for running submitted programs.

The worker uses child processes to execute code instead of running
user-submitted programs directly inside the main backend process. This
separates code execution from the API and worker control flow.

The execution result is then returned to the worker, which updates the
submission record.

> **Security note:** Running untrusted code requires strong isolation.
> Child processes alone are not a complete sandbox. Before exposing this
> platform publicly, execution should be restricted with appropriate
> OS/container isolation, resource limits, timeouts, filesystem
> controls, and network restrictions.

### 6. Database --- Users and Submissions

The database stores user information and submission records.

The architecture uses two main kinds of data:

**User record** - `id` - `username` - `password` (stored as a password
hash, not as plain text)

**Submission record** - `id` - `code` - `language` - `output` -
`status` - `userId`

The `userId` connects each submission to the user who created it. This
allows the backend to ensure that users can access only their own
submissions.

A submission begins with a processing status. After a worker finishes
executing the code, the worker updates the submission's output and
status in the database.

### 7. Submission Status and Result Retrieval

Code execution is asynchronous, so the initial submission response does
not necessarily contain the final output.

The lifecycle is:

``` text
User submits code
       |
       v
Backend creates submission
       |
       v
Status = processing
       |
       v
Job added to Redis queue
       |
       v
Worker picks up the job
       |
       v
Code executes in a child process
       |
       v
Worker updates output and status in database
       |
       v
Frontend retrieves the updated submission
```

The frontend can use the submission ID to request the latest status and
output from the backend. The result-retrieval endpoint can be polled
until the submission reaches a final state.

## Technology Stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Frontend                            React

  Styling                             Tailwind CSS

  Code editor                         CodeMirror 6

  Frontend tooling/runtime            Bun

  Backend API                         Express.js

  Backend runtime                     Bun

  Authentication                      JWT

  Database access                     Prisma

  Database                            PostgreSQL (configure your database
                                      provider through the connection
                                      string)

  Job queue                           Redis

  Code execution                      Child processes managed by the
                                      execution pool
  -----------------------------------------------------------------------

## Authentication Flow

1.  A user creates an account through the signup endpoint.
2.  The backend hashes the password before storing the user record.
3.  During signin, the backend verifies the submitted password against
    the stored hash.
4.  If the credentials are valid, the backend creates a JWT.
5.  The frontend stores the token and sends it with protected requests
    using the header:

``` http
Authorization: Bearer <JWT_TOKEN>
```

6.  The authentication middleware verifies the token and makes the
    authenticated user's ID available to protected routes.

## API Overview

The current backend flow includes these endpoints:

  -----------------------------------------------------------------------------
  Method                  Endpoint                      Purpose
  ----------------------- ----------------------------- -----------------------
  `POST`                  `/signup`                     Create a user account

  `POST`                  `/signin`                     Authenticate a user and
                                                        receive a JWT

  `GET`                   `/test`                       Check that the API is
                                                        reachable

  `POST`                  `/submission`                 Create a submission and
                                                        enqueue its execution
                                                        job

  `GET`                   `/submission/:submissionId`   Retrieve a submission's
                                                        status
  -----------------------------------------------------------------------------

Protected submission routes require a valid JWT bearer token.

## Running Locally

The exact commands may vary depending on your package scripts and
environment. At a high level:

1.  Install the project dependencies.
2.  Configure the environment variables for the database, Redis, and JWT
    secret.
3.  Run the required Prisma setup/generation and database migrations.
4.  Start Redis.
5.  Start the backend API.
6.  Start one or more worker processes.
7.  Start the frontend.

Example environment variables:

``` env
DATABASE_URL="your_database_connection_string"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="replace_with_a_long_random_secret"
```

Do not commit your real `.env` file or production secrets to GitHub. Add
`.env` to `.gitignore` and provide a safe `.env.example` file instead.

## Design Principles

-   **Separation of concerns:** The API handles requests while workers
    handle code execution.
-   **Asynchronous processing:** Users do not have to keep an API
    request open while their code runs.
-   **Horizontal worker scaling:** More workers can be added to process
    jobs concurrently.
-   **Persistent submission records:** Submission status and output are
    stored in the database.
-   **User-specific access:** Each submission is associated with its
    owner through `userId`.

## Current Architecture vs. Production Hardening

This project demonstrates the core architecture of an online judge. A
production-grade judge needs additional protections and operational
features, including:

-   Sandboxed execution for untrusted code.
-   CPU, memory, process-count, and execution-time limits.
-   Secure temporary directories and controlled file access.
-   Network access restrictions during execution.
-   Queue retry and failed-job handling.
-   Worker health checks and graceful shutdown.
-   Rate limiting and request validation.
-   Test-case evaluation and verdicts such as Accepted, Wrong Answer,
    and Time Limit Exceeded, if/when those features are added.

These are important hardening steps and should not be assumed to exist
just because the architecture uses workers and child processes.

------------------------------------------------------------------------

## Project Status

The platform is being developed. The README describes the architecture
and technology choices currently established in the project; setup
commands and additional capabilities can be added as the implementation
evolves.
