"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

type Project = {
  id: string;
  name: string;
  createdAt: number;
};

type DeleteProgress = {
  total: number;
  current: number;
  currentProject: string;
};

export default function Home() {
  const [token, setToken] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState<DeleteProgress | null>(null);
  const [tokenError, setTokenError] = useState("");

  // Fetch project list
  const fetchProjects = async () => {
    if (!token.trim()) {
      setTokenError("Please enter your Vercel Token");
      return;
    }
    
    setTokenError("");
    setLoading(true);
    
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch projects");
      }

      const data = await response.json();
      setProjects(data.projects);
      setSelectedProjects(new Set());
      toast.success(`Successfully loaded ${data.projects.length} projects`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  // Toggle project selection
  const toggleProject = (projectId: string) => {
    const newSelected = new Set(selectedProjects);
    if (newSelected.has(projectId)) {
      newSelected.delete(projectId);
    } else {
      newSelected.add(projectId);
    }
    setSelectedProjects(newSelected);
  };

  // Toggle select all / deselect all
  const toggleAll = () => {
    if (selectedProjects.size === projects.length) {
      setSelectedProjects(new Set());
    } else {
      setSelectedProjects(new Set(projects.map(p => p.id)));
    }
  };

  // Delete selected projects
  const deleteSelectedProjects = async () => {
    if (selectedProjects.size === 0) {
      toast.error("Please select at least one project");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedProjects.size} project(s)? This action cannot be undone!`
    );

    if (!confirmed) return;

    setDeleting(true);
    const projectsToDelete = Array.from(selectedProjects);
    const total = projectsToDelete.length;

    try {
      for (let i = 0; i < projectsToDelete.length; i++) {
        const projectId = projectsToDelete[i];
        const project = projects.find(p => p.id === projectId);
        
        setDeleteProgress({
          total,
          current: i + 1,
          currentProject: project?.name || projectId,
        });

        const response = await fetch("/api/projects", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, projectId }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(`Failed to delete project ${project?.name || projectId}: ${error.error}`);
        }

        // Remove deleted project from list
        setProjects(prev => prev.filter(p => p.id !== projectId));
        setSelectedProjects(prev => {
          const newSet = new Set(prev);
          newSet.delete(projectId);
          return newSet;
        });
      }

      toast.success(`Successfully deleted ${total} project(s)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error deleting projects");
    } finally {
      setDeleting(false);
      setDeleteProgress(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Vercel Project Manager</h1>
          <p className="text-muted-foreground">Batch manage and delete Vercel projects</p>
        </div>

        {/* Token Input Card */}
        <Card>
          <CardHeader>
            <CardTitle>1. Enter Vercel Token</CardTitle>
            <CardDescription>
              Get your API Token from <a href="https://vercel.com/account/tokens" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Vercel Settings</a>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Token</Label>
              <Input
                id="token"
                type="password"
                placeholder="Enter your Vercel Token"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setTokenError("");
                }}
                disabled={loading || deleting}
                className={tokenError ? "border-destructive" : ""}
              />
              {tokenError && (
                <p className="text-sm text-destructive">{tokenError}</p>
              )}
            </div>
            <Button 
              onClick={fetchProjects} 
              disabled={loading || deleting}
              className="w-full sm:w-auto"
            >
              {loading ? "Loading..." : "Fetch Projects"}
            </Button>
          </CardContent>
        </Card>

        {/* Project List Card */}
        {projects.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>2. Select Projects to Delete</CardTitle>
                  <CardDescription>
                    Selected {selectedProjects.size} / {projects.length} projects
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleAll}
                    disabled={deleting}
                  >
                    {selectedProjects.size === projects.length ? "Deselect All" : "Select All"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={deleteSelectedProjects}
                    disabled={deleting || selectedProjects.size === 0}
                  >
                    Delete Selected
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Delete Progress */}
              {deleteProgress && (
                <div className="mb-6 p-4 bg-muted rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Deletion Progress</span>
                    <span className="text-muted-foreground">
                      {deleteProgress.current} / {deleteProgress.total}
                    </span>
                  </div>
                  <Progress value={(deleteProgress.current / deleteProgress.total) * 100} />
                  <p className="text-sm text-muted-foreground">
                    Deleting: {deleteProgress.currentProject}
                  </p>
                </div>
              )}

              {/* Project List */}
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors"
                  >
                    <Checkbox
                      checked={selectedProjects.has(project.id)}
                      onCheckedChange={() => toggleProject(project.id)}
                      disabled={deleting}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{project.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Created on {new Date(project.createdAt).toLocaleDateString('en-US')}
                      </p>
                    </div>
                    <code className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                      {project.id}
                    </code>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {projects.length === 0 && !loading && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Enter your token and click "Fetch Projects" to get started
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
