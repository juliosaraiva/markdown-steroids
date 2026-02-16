# Markdown with Code Examples

This document demonstrates various code block formats and inline code usage for testing purposes.

## Inline Code

Throughout documentation, we often use `inline code` to reference function names, variables, or commands. For example, you might write about the `console.log()` function or the `print()` statement in Python.

Here are some inline code examples:
- The `Array.map()` method transforms each element
- Use `git commit -m "message"` to commit changes
- The `os.path.join()` function handles path operations
- Execute `cargo build --release` to build optimized Rust binaries
- Call `len(my_list)` to get the length

## JavaScript/TypeScript Code Blocks

Here's a TypeScript function with type annotations:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}

async function fetchUser(userId: number): Promise<User> {
  const response = await fetch(`/api/users/${userId}`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

const users: User[] = [];
users.push({
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  isActive: true
});
```

A JavaScript example with async/await:

```javascript
class DataProcessor {
  constructor(name) {
    this.name = name;
    this.data = [];
  }

  async loadData(url) {
    try {
      const response = await fetch(url);
      this.data = await response.json();
      console.log(`Loaded ${this.data.length} records`);
      return this.data;
    } catch (error) {
      console.error("Error loading data:", error);
      throw error;
    }
  }

  process() {
    return this.data.map(item => ({
      ...item,
      processed: true,
      timestamp: new Date().toISOString()
    }));
  }
}
```

## Python Code Blocks

A Python example with decorators and class methods:

```python
from typing import List, Dict, Optional
from dataclasses import dataclass
from datetime import datetime

@dataclass
class Person:
    name: str
    age: int
    email: Optional[str] = None

class PersonManager:
    def __init__(self):
        self.people: List[Person] = []

    def add_person(self, person: Person) -> None:
        """Add a person to the manager."""
        if person not in self.people:
            self.people.append(person)

    def get_adults(self) -> List[Person]:
        """Return all people who are 18 or older."""
        return [p for p in self.people if p.age >= 18]

    def __repr__(self) -> str:
        return f"PersonManager(count={len(self.people)})"

# Usage example
manager = PersonManager()
manager.add_person(Person("Alice", 30, "alice@example.com"))
manager.add_person(Person("Bob", 16))
print(manager.get_adults())
```

A Python data processing example:

```python
import pandas as pd
import numpy as np

def analyze_data(csv_file: str) -> Dict[str, float]:
    """Load and analyze data from a CSV file."""
    df = pd.read_csv(csv_file)

    # Calculate statistics
    stats = {
        'mean': float(df['value'].mean()),
        'median': float(df['value'].median()),
        'std_dev': float(df['value'].std()),
        'min': float(df['value'].min()),
        'max': float(df['value'].max())
    }

    return stats
```

## Rust Code Blocks

A Rust example with trait implementation:

```rust
use std::collections::HashMap;

trait DataStore {
    fn get(&self, key: &str) -> Option<String>;
    fn set(&mut self, key: String, value: String);
}

struct MemoryStore {
    data: HashMap<String, String>,
}

impl DataStore for MemoryStore {
    fn get(&self, key: &str) -> Option<String> {
        self.data.get(key).cloned()
    }

    fn set(&mut self, key: String, value: String) {
        self.data.insert(key, value);
    }
}

fn main() {
    let mut store = MemoryStore {
        data: HashMap::new(),
    };

    store.set("key1".to_string(), "value1".to_string());
    match store.get("key1") {
        Some(value) => println!("Found: {}", value),
        None => println!("Not found"),
    }
}
```

Another Rust example with error handling:

```rust
use std::fs::File;
use std::io::{self, Read};

fn read_file_contents(path: &str) -> io::Result<String> {
    let mut file = File::open(path)?;
    let mut contents = String::new();
    file.read_to_string(&mut contents)?;
    Ok(contents)
}

fn main() {
    match read_file_contents("config.txt") {
        Ok(contents) => println!("File contents: {}", contents),
        Err(e) => eprintln!("Error reading file: {}", e),
    }
}
```

## Code Block with No Language Specified

Sometimes you might have generic code or pseudocode without a specific language:

```
function example() {
  variable x = 10
  variable y = 20
  result = x + y
  return result
}

if result > 25 then
  print "Large result"
else
  print "Small result"
end
```

## SQL Code Block

A SQL example for database operations:

```sql
SELECT
    u.user_id,
    u.username,
    COUNT(p.post_id) as post_count,
    AVG(p.likes) as avg_likes
FROM users u
LEFT JOIN posts p ON u.user_id = p.user_id
WHERE u.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY u.user_id, u.username
HAVING COUNT(p.post_id) > 5
ORDER BY post_count DESC
LIMIT 10;
```

## JSON Code Block

Configuration or data structures in JSON:

```json
{
  "name": "my-project",
  "version": "1.0.0",
  "description": "A sample project",
  "scripts": {
    "build": "npm run compile && npm run bundle",
    "test": "jest --coverage",
    "lint": "eslint src/"
  },
  "dependencies": {
    "express": "^4.18.0",
    "react": "^18.0.0"
  },
  "devDependencies": {
    "@types/node": "^18.0.0",
    "typescript": "^5.0.0"
  }
}
```

## YAML Code Block

Configuration in YAML format:

```yaml
application:
  name: MyApp
  version: 1.0.0
  port: 3000

database:
  host: localhost
  port: 5432
  name: myapp_db
  pool:
    min: 5
    max: 20

logging:
  level: info
  format: json
  transports:
    - type: file
      filename: app.log
    - type: console
```

## Bash/Shell Code Block

Shell script example:

```bash
#!/bin/bash

# Simple deployment script
set -e

echo "Building application..."
npm install
npm run build

echo "Running tests..."
npm test

echo "Deploying to production..."
ssh user@server "cd /app && git pull origin main && npm install"

echo "Deployment complete!"
```

## Conclusion

Code blocks in markdown are essential for technical documentation. Supporting multiple languages with syntax highlighting helps readers understand code more effectively. Remember to use inline `code` for short references and code blocks for larger examples.
