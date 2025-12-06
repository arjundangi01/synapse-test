"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Folder, FileText, CheckSquare, Workflow } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { BusinessModule } from "@/types"

interface BusinessModulesProps {
  projectId: string
}

const moduleTypes = [
  { value: "planning", label: "Planning" },
  { value: "operations", label: "Operations" },
  { value: "finance", label: "Finance" },
  { value: "marketing", label: "Marketing" },
  { value: "hr", label: "HR" },
  { value: "custom", label: "Custom" },
]

export function BusinessModules({ projectId }: BusinessModulesProps) {
  const { toast } = useToast()
  const [modules, setModules] = useState<BusinessModule[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "custom" as BusinessModule["type"],
  })

  const handleAddModule = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a module name",
        variant: "destructive",
      })
      return
    }

    const newModule: BusinessModule = {
      id: Date.now().toString(),
      projectId,
      name: formData.name,
      type: formData.type,
      documents: [],
      resources: [],
      checklists: [],
      workflows: [],
      order: modules.length,
    }

    setModules([...modules, newModule])
    toast({
      title: "Module Added",
      description: `${formData.name} module has been created`,
    })

    setFormData({ name: "", type: "custom" })
    setIsDialogOpen(false)
  }

  const handleModuleClick = (moduleId: string) => {
    // Navigate to module detail page
    toast({
      title: "Module",
      description: "Module detail view coming soon",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Project Modules</h2>
          <p className="text-muted-foreground">
            Organize your business project into modules
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Module
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Module</DialogTitle>
              <DialogDescription>
                Add a new module to organize your project
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Module Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Q4 Planning"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Module Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v as any })}
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {moduleTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddModule}>Create Module</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {modules.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Folder className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No modules yet</h3>
            <p className="text-muted-foreground mb-4">
              Create modules to organize your business project
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Module
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((module) => (
            <Card
              key={module.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleModuleClick(module.id)}
            >
              <CardHeader>
                <CardTitle>{module.name}</CardTitle>
                <CardDescription className="capitalize">{module.type}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    {module.documents.length}
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckSquare className="h-4 w-4" />
                    {module.checklists.length}
                  </span>
                  <span className="flex items-center gap-1">
                    <Workflow className="h-4 w-4" />
                    {module.workflows.length}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

