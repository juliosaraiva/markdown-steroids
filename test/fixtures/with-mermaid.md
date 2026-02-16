# Markdown with Mermaid Diagrams

This document demonstrates how to embed mermaid diagrams within markdown content alongside regular text.

## Introduction

Mermaid is a JavaScript-based diagramming and charting tool that allows you to create diagrams using a simple markdown-like syntax. This fixture shows various types of mermaid diagrams integrated into a markdown document.

## Flowchart Example

Here's a flowchart showing a simple decision-making process:

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Keep going]
    B -->|No| D[Debug the code]
    D --> E{Fixed?}
    E -->|Yes| C
    E -->|No| D
    C --> F[Deploy]
    F --> G[End]
    style A fill:#90EE90
    style G fill:#FFB6C6
```

This flowchart demonstrates a common development workflow where debugging might loop back until the issue is resolved.

## Another Flowchart

A more complex flowchart showing a user registration process:

```mermaid
graph TD
    Start([User Opens App]) --> Check{Account exists?}
    Check -->|Yes| Login[Enter credentials]
    Check -->|No| Signup[Go to signup]
    Login --> Verify{Credentials valid?}
    Verify -->|No| LoginFail[Show error]
    LoginFail --> Login
    Verify -->|Yes| Dashboard[Go to Dashboard]
    Signup --> EnterInfo[Enter information]
    EnterInfo --> ValidateEmail{Email valid?}
    ValidateEmail -->|No| SignupFail[Show error]
    SignupFail --> EnterInfo
    ValidateEmail -->|Yes| CreateAccount[Create account]
    CreateAccount --> Dashboard
    Dashboard --> End([Logged In])
    style Start fill:#AED6F1
    style End fill:#A9DFBF
```

## Sequence Diagram

A sequence diagram showing interactions between different components:

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server
    participant Database

    User->>Client: Click Login
    Client->>Server: Send credentials
    Server->>Database: Query user
    Database-->>Server: Return user data
    Server->>Server: Verify password
    Server-->>Client: Send token
    Client->>Client: Store token
    Client-->>User: Show dashboard
```

## Another Sequence Diagram

A sequence diagram for an API call with error handling:

```mermaid
sequenceDiagram
    participant Browser
    participant API
    participant Cache
    participant Database

    Browser->>API: GET /api/posts
    API->>Cache: Check cache
    alt Cache hit
        Cache-->>API: Return data
    else Cache miss
        API->>Database: Query posts
        Database-->>API: Return records
        API->>Cache: Store in cache
    end
    API-->>Browser: JSON response
    Browser->>Browser: Render page
```

## More Complex Flowchart

A flowchart for a data processing pipeline:

```mermaid
graph LR
    A[Data Input] --> B[Parse]
    B --> C{Valid?}
    C -->|No| D[Log Error]
    D --> E[Alert Admin]
    C -->|Yes| F[Transform]
    F --> G[Validate]
    G --> H{Rules OK?}
    H -->|No| D
    H -->|Yes| I[Store]
    I --> J[Notify]
    J --> K[End]
    style A fill:#FFF4E6
    style K fill:#E8F8F5
```

## Conclusion

Mermaid diagrams can be seamlessly integrated into markdown documents, making it easy to include visual representations of workflows, processes, and system interactions directly in your documentation. The diagrams are rendered on the fly and can include styling for better visualization.
