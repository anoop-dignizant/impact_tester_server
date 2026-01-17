import { Request, Response } from 'express';
import axios from 'axios';

const AI_SERVER_URL = 'http://localhost:8000';

export class AIController {

    /**
     * POST /ai/enrich
     * Body: { nodeId, nodeType, label, context }
     */
    static async enrichNode(req: Request, res: Response) {
        try {
            const result = await axios.post(`${AI_SERVER_URL}/graph/enrich`, req.body);
            res.json(result.data);
        } catch (error) {
            console.error('[AI PROXY] Enrichment failed:', error);
            res.status(502).json({ error: 'AI Server Connection Failed' });
        }
    }

    /**
     * POST /ai/analyze-impact
     * Body: { changedFiles, graphContext }
     */
    static async analyzeImpact(req: Request, res: Response) {
        try {
             // Map legacy request to new AI server format if needed, or pass through
            const result = await axios.post(`${AI_SERVER_URL}/impact/check`, req.body);
            res.json(result.data);
        } catch (error) {
            console.error('[AI PROXY] Impact Analysis failed:', error);
             res.status(502).json({ error: 'AI Server Connection Failed' });
        }
    }

    /**
     * POST /ai/classify-change
     * Body: { oldSignature, newSignature }
     */
    static async classifyChange(req: Request, res: Response) {
        // This endpoint might need to be deprecated or redirected to a granular endpoint
        // For now, mapping it to impact check or a specific classification endpoint if it exists
        // Since architecture didn't specify separate classify endpoint, leveraging generic impact for now or mocking response
        try {
             // Future: Add dedicated classification endpoint in AI server
             res.json({ message: "Endpoint migrated to Impact Analysis" });
        } catch (error) {
            res.status(500).json({ error: (error as Error).message });
        }
    }
}
