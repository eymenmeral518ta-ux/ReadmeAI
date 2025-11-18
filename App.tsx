import React, { useState, useCallback, useEffect } from 'react';
import { generateReadme } from './services/geminiService';
import type { Repository } from './types';
import { GitHubIcon } from './components/icons/GitHubIcon';
import { SpinnerIcon } from './components/icons/SpinnerIcon';
import { CopyIcon } from './components/icons/CopyIcon';
import { FileCodeIcon } from './components/icons/FileCodeIcon';
import { EyeIcon } from './components/icons/EyeIcon';
import { MarkdownPreview } from './components/MarkdownPreview';
import { ImageGallery } from './components/ImageGallery';
import { ImageIcon } from './components/icons/ImageIcon';

const PLACEHOLDER_README = `
# ReadmeAI ✨

Welcome to ReadmeAI! This tool helps you generate professional README files for your projects in seconds.

## How to use

1.  **Connect to GitHub:** Enter your GitHub username to fetch your repositories.
2.  **Select a Project:** Choose a repository from the dropdown list.
3.  **Describe Your Project:** Add a brief description of your project's purpose and key features.
4.  **(Optional) Select a Banner:** Click the image placeholder to choose a custom banner.
5.  **Generate:** Click "Generate README" and let the AI do the work!

Your generated README will appear here, with both a preview and the raw Markdown code.
`;

type ActiveTab = 'preview' | 'code';

const fetchRepos = async (username: string): Promise<Repository[]> => {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`);
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`GitHub user "${username}" not found.`);
        }
        throw new Error(`Failed to fetch repositories. Status: ${response.status}`);
    }
    const data = await response.json();
    return data.map((repo: any) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description || 'No description provided.',
    }));
};

export default function App() {
    const [githubUsername, setGithubUsername] = useState('');
    const [repositories, setRepositories] = useState<Repository[]>([]);
    const [selectedRepo, setSelectedRepo] = useState<string>('');
    const [projectDescription, setProjectDescription] = useState('');
    const [generatedReadme, setGeneratedReadme] = useState<string>(PLACEHOLDER_README);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingRepos, setIsFetchingRepos] = useState(false);
    const [repoError, setRepoError] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<ActiveTab>('preview');
    const [copySuccess, setCopySuccess] = useState(false);
    const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);

    useEffect(() => {
        const handleRepoFetch = async () => {
            if (!githubUsername) {
                setRepositories([]);
                setSelectedRepo('');
                setProjectDescription('');
                setSelectedImageUrl(null);
                setRepoError(null);
                return;
            }

            setIsFetchingRepos(true);
            setRepoError(null);
            setRepositories([]);

            try {
                const fetchedRepos = await fetchRepos(githubUsername);
                if (fetchedRepos.length > 0) {
                    setRepositories(fetchedRepos);
                    setSelectedRepo(fetchedRepos[0].name);
                    setProjectDescription(fetchedRepos[0].description);
                } else {
                    setRepoError(`No public repositories found for user "${githubUsername}".`);
                }
            } catch (err: any) {
                setRepoError(err.message || "An unknown error occurred while fetching repositories.");
            } finally {
                setIsFetchingRepos(false);
            }
        };

        const timerId = setTimeout(handleRepoFetch, 500);
        return () => clearTimeout(timerId);
    }, [githubUsername]);

    const handleRepoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const repoName = e.target.value;
        setSelectedRepo(repoName);
        const repo = repositories.find(r => r.name === repoName);
        if (repo) {
            setProjectDescription(repo.description);
        }
        setSelectedImageUrl(null);
    };
    
    const handleGenerateReadme = useCallback(async () => {
        if (!selectedRepo || !projectDescription) {
            setError("Please select a repository and provide a description.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedReadme('');

        try {
            const readme = await generateReadme(selectedRepo, projectDescription, selectedImageUrl ?? undefined);
            setGeneratedReadme(readme);
        } catch (err: any) {
            setError(err.toString());
        } finally {
            setIsLoading(false);
        }
    }, [selectedRepo, projectDescription, selectedImageUrl]);
    
    const copyToClipboard = useCallback(() => {
        navigator.clipboard.writeText(generatedReadme).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    }, [generatedReadme]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col p-4 md:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
                    ReadmeAI
                </h1>
                <p className="text-gray-400 mt-2">Generate professional READMEs for your projects instantly.</p>
            </header>

            <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Panel: Controls */}
                <div className="bg-gray-800/50 rounded-lg shadow-2xl p-6 border border-gray-700 flex flex-col">
                    <h2 className="text-2xl font-bold mb-6 text-gray-200">Configuration</h2>
                    
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="githubUser" className="block text-sm font-medium text-gray-300 mb-2">GitHub Username</label>
                            <div className="relative">
                                <GitHubIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    id="githubUser"
                                    placeholder="e.g., your-github-username"
                                    value={githubUsername}
                                    onChange={(e) => setGithubUsername(e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                    aria-describedby="repo-status"
                                />
                            </div>
                            <div id="repo-status" className="mt-2 text-sm" aria-live="polite">
                                {isFetchingRepos && <p className="text-gray-400 flex items-center"><SpinnerIcon className="w-4 h-4 mr-2" />Fetching repositories...</p>}
                                {repoError && <p className="text-red-400">{repoError}</p>}
                            </div>
                        </div>

                        {repositories.length > 0 && !isFetchingRepos && (
                             <div>
                                <label htmlFor="repository" className="block text-sm font-medium text-gray-300 mb-2">Select Repository</label>
                                <select
                                    id="repository"
                                    value={selectedRepo}
                                    onChange={handleRepoChange}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-md py-2 px-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-no-repeat"
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                                        backgroundPosition: 'right 0.5rem center',
                                        backgroundSize: '1.5em 1.5em'
                                    }}
                                >
                                    {repositories.map(repo => (
                                        <option key={repo.id} value={repo.name}>{repo.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">Project Description</label>
                            <textarea
                                id="description"
                                rows={4}
                                placeholder="Describe your project's main purpose, features, and the problem it solves."
                                value={projectDescription}
                                onChange={(e) => setProjectDescription(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-600 rounded-md py-2 px-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                disabled={!selectedRepo}
                            />
                        </div>

                        <div>
                           <label className="block text-sm font-medium text-gray-300 mb-2">Banner Image (Optional)</label>
                           <button 
                                type="button"
                                className="w-full aspect-video bg-gray-900 border border-gray-600 rounded-md flex items-center justify-center relative group cursor-pointer disabled:cursor-not-allowed disabled:opacity-50" 
                                onClick={() => selectedRepo && setIsGalleryOpen(true)}
                                disabled={!selectedRepo}
                                aria-label="Select a banner image"
                            >
                               {selectedImageUrl ? (
                                   <img src={selectedImageUrl.replace('1200x600', '400x250')} alt="Selected project banner" className="w-full h-full object-cover rounded-md" />
                               ) : (
                                   <div className="text-center text-gray-500">
                                       <ImageIcon className="w-10 h-10 mx-auto mb-2" />
                                       <p className="text-sm">Click to select an image</p>
                                       <p className="text-xs">(or one will be auto-generated)</p>
                                   </div>
                               )}
                               <div 
                                   className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md"
                               >
                                   <span className="text-white font-semibold">
                                     {selectedImageUrl ? 'Change Image' : 'Select an Image'}
                                   </span>
                               </div>
                           </button>
                        </div>

                    </div>

                    <div className="mt-auto pt-6">
                         {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
                        <button
                            onClick={handleGenerateReadme}
                            disabled={isLoading || !selectedRepo || !projectDescription}
                            className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-all duration-300 transform hover:scale-105"
                        >
                            {isLoading ? (
                                <>
                                    <SpinnerIcon className="w-5 h-5 mr-2" />
                                    Generating...
                                </>
                            ) : (
                                "Generate README"
                            )}
                        </button>
                    </div>
                </div>

                {/* Right Panel: Output */}
                <div className="bg-gray-800/50 rounded-lg shadow-2xl flex flex-col border border-gray-700">
                    <div className="flex items-center justify-between border-b border-gray-700 p-2">
                        <div className="flex space-x-1 bg-gray-900/50 p-1 rounded-md">
                           <button onClick={() => setActiveTab('preview')} className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center transition ${activeTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                               <EyeIcon className="w-4 h-4 mr-2" /> Preview
                           </button>
                           <button onClick={() => setActiveTab('code')} className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center transition ${activeTab === 'code' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                               <FileCodeIcon className="w-4 h-4 mr-2" /> Code
                           </button>
                        </div>
                         <button onClick={copyToClipboard} className="px-3 py-1.5 text-sm font-medium rounded-md flex items-center transition bg-gray-700 hover:bg-gray-600 text-gray-300">
                            <CopyIcon className="w-4 h-4 mr-2" /> {copySuccess ? 'Copied!' : 'Copy'}
                        </button>
                    </div>

                    <div className="flex-grow overflow-y-auto relative">
                        {isLoading && (
                            <div className="absolute inset-0 bg-gray-800/50 flex flex-col items-center justify-center z-10">
                                <SpinnerIcon className="w-10 h-10 text-indigo-400" />
                                <p className="mt-4 text-gray-300">Generating your README...</p>
                            </div>
                        )}
                        <div className={`${isLoading ? 'blur-sm' : ''} transition-all`}>
                            {activeTab === 'preview' ? (
                                <MarkdownPreview markdown={generatedReadme} />
                            ) : (
                                <textarea
                                    readOnly
                                    value={generatedReadme}
                                    className="w-full h-full bg-transparent p-4 text-gray-300 font-mono text-sm resize-none focus:outline-none"
                                    style={{minHeight: '400px'}}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </main>
             {isGalleryOpen && (
                <ImageGallery 
                    keywords={`${selectedRepo} ${projectDescription}`}
                    onImageSelect={setSelectedImageUrl}
                    onClose={() => setIsGalleryOpen(false)}
                />
            )}
        </div>
    );
}