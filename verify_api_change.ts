import axios from 'axios';

// Mock payload reflecting the user's scenario
// OLD CODE: app.get("/users") ...
// NEW CODE: app.get("/userssdfasds") ...

const changedFilePath = "src/index.ts"; // Assuming this is where the route is
const oldContent = `
import express, { Request, Response } from 'express';
const app = express();

interface User {
    id: number;
    name: string;
}

const getUsers = (): User[] => {
    return [{ id: 1, name: 'Alice' }];
};

// List all users data
app.get("/users", (req: Request, res: Response) => {
  res.json(getUsers());
  console.log("Listed all users data");
});
`;

const newContent = `
import express, { Request, Response } from 'express';
const app = express();

interface User {
    id: number;
    name: string;
}

const getUsers = (): User[] => {
    return [{ id: 1, name: 'Alice' }];
};

// List all users data111 7777
app.get("/userssdfasds", (req: Request, res: Response) => {
  res.json(getUsers());
  console.log("Listed all users data1");
});
`;

async function verify() {
    try {
        console.log('Sending manual impact check to AI Server...');
        const res = await axios.post('http://localhost:8000/impact/check', {
            project_id: "syncrup_test",
            file_path: changedFilePath,
            diff_content: "", // Optional if old/new provided
            old_content: oldContent,
            new_content: newContent
        });

        console.log('--- AI SERVER RESPONSE ---');
        console.log(JSON.stringify(res.data, null, 2));

        if (res.data.is_breaking) {
            console.log('\n[PASS] Correctly detected as BREAKING');
        } else {
            console.log('\n[FAIL] Failed to detect as BREAKING');
        }

        const changedFuncs = res.data.affected_nodes.map((n: any) => n.id).concat(
            // The AI return might be in a different field in the future, but right now api_server 
            // maps ai_server's "changedFunctions" to "affected_nodes" (via impact_engine or graph)
            // Wait, api_server.py maps AI output to 'changed_functions' variable, 
            // but if search_for_usages finds nothing (because mock project has no callers),
            // affected_nodes might be empty.
            // However, our prompt engineering goal is to match "changedFunctions" output from AI.
            // We can unfortunately only see the AI output via api_server logs OR if we assume
            // api_server returns it. 
            // Currently api_server returns 'risk_score' and 'affected_nodes'.
            // It does NOT strictly return the raw 'changedFunctions' list in the response body.
            // But we added severity/is_breaking/explanation to the response model.
            []
        );

        console.log('Is Breaking:', res.data.is_breaking);
        console.log('Explanation:', res.data.explanation);

    } catch (err: any) {
        console.error('Error:', err.message);
        if (err.response) {
            console.error('Data:', err.response.data);
        }
    }
}

verify();
