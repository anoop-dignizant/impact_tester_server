import axios from 'axios';

const payload = {
    "ref": "refs/heads/main",
    "before": "c5634fbfba9f6705d9199a6992a9bf98b764357f",
    "after": "e869eeefa58b45e0eecdbd57940a9ce2a0bd9eb6",
    "repository": {
        "id": 1136209049,
        "name": "server",
        "full_name": "anoop-dignizant/server",
        "private": false,
        "owner": {
            "name": "anoop-dignizant",
            "email": "anoop@dignizant.com",
            "login": "anoop-dignizant"
        },
        "html_url": "https://github.com/anoop-dignizant/server",
        "url": "https://api.github.com/repos/anoop-dignizant/server",
        "clone_url": "https://github.com/anoop-dignizant/server.git"
    },
    "commits": [
        {
            "id": "e869eeefa58b45e0eecdbd57940a9ce2a0bd9eb6",
            "message": "feat: add additional field to getUsers response",
            "timestamp": "2026-01-17T16:52:54+05:30",
            "url": "https://github.com/anoop-dignizant/server/commit/e869eeefa58b45e0eecdbd57940a9ce2a0bd9eb6",
            "author": {
                "name": "anoop-dignizant",
                "email": "anoop@dignizant.com"
            },
            "modified": [
                "src/store.ts"
            ]
        }
    ],
    "head_commit": {
        "id": "e869eeefa58b45e0eecdbd57940a9ce2a0bd9eb6",
        "message": "feat: add additional field to getUsers response",
        "modified": [
            "src/store.ts"
        ]
    }
};

async function verify() {
    try {
        console.log('Sending webhook payload...');
        const res = await axios.post('http://localhost:3000/webhook/github', payload, {
            headers: {
                'x-hub-signature-256': 'sha256=dummy_signature' // Verification commented out in controller
            }
        });
        console.log('Response:', res.data);
    } catch (err: any) {
        console.error('Error:', err.message);
        if (err.response) {
            console.error('Data:', err.response.data);
        }
    }
}

verify();
