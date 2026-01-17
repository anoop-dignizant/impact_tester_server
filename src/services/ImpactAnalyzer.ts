import { AIService } from './AIService';
import path from 'path';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ImpactResult {
    projectId: string;
    changedFile: string;
    changedRepo: string;
    affectedFiles: Array<{
        repoId: string;
        repoName?: string;
        filePath: string;
        reason: string;
        context?: string; // Code snippet showing usage
    }>;
    diff?: {
        oldContent: string;
        newContent: string;
    };
    isBreaking: boolean;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    explanation: string;
    timestamp: string;
    // NEW: API Contract Analysis
    apiChanges?: {
        removed_endpoints: string[];
        added_endpoints: string[];
        changed_endpoints: string[];
        is_breaking: boolean;
    } | null;
    affectedFrontendFiles?: Array<{
        filename: string;
        line: number;
        raw_line?: string;
        snippet?: string;
        context_lines?: Array<{
            line_number: number;
            content: string;
            is_affected: boolean;
        }>;
    }>;
}

export class ImpactAnalyzer {
    private aiServerUrl = 'http://localhost:8000';

    async analyzeFileChange(
        projectId: string,
        repoId: string,
        filePath: string,
        oldContent?: string,
        newContent?: string
    ): Promise<ImpactResult> {
        console.log(`[IMPACT] Analyzing impact for ${filePath} in repo ${repoId} via AI Server`);

        try {
            // Assume the repo is cloned locally in syncrup_server/repos/repoId
            // This is required so the AI Server can crawl it if needed (via repo_path arg)
            const repoPath = path.resolve(process.cwd(), 'repos', repoId);

            const payload = {
                project_id: projectId,
                file_path: filePath,
                diff_content: '', // Optional, we provide content
                old_content: oldContent || '',
                new_content: newContent || '',
                repo_path: repoPath
            };

            const response = await axios.post(`${this.aiServerUrl}/impact/check`, payload);
            const data = response.data;

            console.log(`[IMPACT] AI Server response: Risk=${data.risk_score}, Breaking=${data.is_breaking}`);

            // NEW: Fetch all repositories in this project to resolve repo names to IDs
            const projectRepos = await prisma.repository.findMany({
                where: { projectId }
            });

            const affectedFiles = (data.affected_nodes || []).map((node: any) => {
                let nodeRepoId = repoId;
                let nodeRepoName = '';
                let nodeFilePath = node.id;

                // Resolve repo name to ID and keep the name for display
                if (node.repo) {
                    const matchedRepo = projectRepos.find(r => r.name === node.repo || r.id === node.repo);
                    if (matchedRepo) {
                        nodeRepoId = matchedRepo.id;
                        nodeRepoName = matchedRepo.name;
                    }
                } else if (node.id.includes(':')) {
                    const parts = node.id.split(':');
                    if (parts.length >= 2) {
                        nodeRepoId = parts[0];
                        nodeFilePath = parts.slice(1).join(':');
                    }
                }

                // If node has 'name' which is filename, use that if filePath seems like an ID
                // api_server Node(id=file, name=basename)

                return {
                    repoId: nodeRepoId,
                    repoName: nodeRepoName,
                    filePath: nodeFilePath,
                    reason: data.propagation_path?.find((e: any) => e.source === node.id)?.type || 'Dependencies affected',
                    context: ''
                };
            });

            return {
                projectId,
                changedFile: filePath,
                changedRepo: repoId,
                affectedFiles,
                isBreaking: data.is_breaking || false,
                severity: data.severity || 'LOW',
                explanation: data.explanation || 'Analyzed by AI Server',
                timestamp: new Date().toISOString(),
                diff: (oldContent && newContent) ? { oldContent, newContent } : undefined,
                // NEW: API Contract Analysis Results
                apiChanges: data.api_changes || null,
                affectedFrontendFiles: data.affected_frontend_files || []
            };

        } catch (error) {
            console.error('[IMPACT] Failed to analyze via AI Server:', (error as any).message);
            if (axios.isAxiosError(error) && error.response) {
                console.error('[IMPACT] Response:', error.response.data);
            }

            // Return safe fallback
            return {
                projectId,
                changedFile: filePath,
                changedRepo: repoId,
                affectedFiles: [],
                isBreaking: false,
                severity: 'LOW',
                explanation: 'AI Server Analysis Failed: ' + (error as Error).message,
                timestamp: new Date().toISOString()
            };
        }
    }
}
