"use client"

import { useState } from "react"
import { useProjectStore } from "@/store/use-project-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Github, Figma, Link2, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { ProjectIntegration } from "@/types"

interface ProjectIntegrationsProps {
  projectId: string
}

const integrationTypes = [
  { value: "github", label: "GitHub", icon: Github },
  { value: "gitlab", label: "GitLab", icon: Github },
  { value: "bitbucket", label: "Bitbucket", icon: Github },
  { value: "figma", label: "Figma", icon: Figma },
  { value: "other", label: "Other", icon: Link2 },
]

export function ProjectIntegrations({ projectId }: ProjectIntegrationsProps) {
  const { selectedProject, updateProject } = useProjectStore()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    type: "github" as ProjectIntegration["type"],
    name: "",
    url: "",
  })

  if (!selectedProject) return null

  const integrations = selectedProject.integrations || []

  const handleAddIntegration = () => {
    if (!formData.name || !formData.url) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      return
    }

    const newIntegration: ProjectIntegration = {
      type: formData.type,
      name: formData.name,
      url: formData.url,
    }

    updateProject(projectId, {
      integrations: [...integrations, newIntegration],
    })

    toast({
      title: "Integration Added",
      description: `${formData.name} has been added`,
    })

    setFormData({ type: "github", name: "", url: "" })
    setIsDialogOpen(false)
  }

  const handleRemoveIntegration = (index: number) => {
    const updated = integrations.filter((_, i) => i !== index)
    updateProject(projectId, {
      integrations: updated,
    })

    toast({
      title: "Integration Removed",
      description: "Integration has been removed",
    })
  }

  const IntegrationIcon = integrationTypes.find((t) => t.value === formData.type)?.icon || Link2

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Integrations</h2>
          <p className="text-muted-foreground">
            Connect external tools and resources to your project
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Integration
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Integration</DialogTitle>
              <DialogDescription>
                Connect an external tool or resource to this project
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="type">Integration Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v as any })}
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {integrationTypes.map((type) => {
                      const Icon = type.icon
                      return (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {type.label}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Main Repository"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://github.com/..."
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddIntegration}>Add Integration</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {integrations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Link2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No integrations yet</h3>
            <p className="text-muted-foreground mb-4">
              Connect external tools to enhance your project
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Integration
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {integrations.map((integration, index) => {
            const IntegrationIcon = integrationTypes.find((t) => t.value === integration.type)?.icon || Link2
            return (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IntegrationIcon className="h-5 w-5" />
                      <CardTitle>{integration.name}</CardTitle>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveIntegration(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription className="capitalize">{integration.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href={integration.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    {integration.url}
                  </a>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

