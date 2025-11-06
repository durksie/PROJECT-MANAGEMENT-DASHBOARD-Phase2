"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Calendar,
  Users,
  ChevronDown,
  X,
  Plus,
  Home,
  UserCheck,
  CalendarDays,
  FolderPlus,
  Menu,
  Heart,
  MessageCircle,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { loadProjects, loadEvents, loadCommunityMembers, saveProjects } from "@/lib/data-utils"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function ProjectDashboard() {
  const [activeNavItem, setActiveNavItem] = useState("Home")
  const [searchQuery, setSearchQuery] = useState("")
  const [projectSearchQuery, setProjectSearchQuery] = useState("")
  const [sortByDate, setSortByDate] = useState("newest")
  const [sortByStatus, setSortByStatus] = useState("all")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const [showAddProject, setShowAddProject] = useState(false)
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [communityPosts, setCommunityPosts] = useState<any[]>([])
  const [showAddPost, setShowAddPost] = useState(false)
  const [postTypeMode, setPostTypeMode] = useState<"post" | "announcement" | null>(null)
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set())
  const [announcementAttachments, setAnnouncementAttachments] = useState<File[]>([])
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    type: "post",
  })

  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    time: "",
    project: "",
    description: "",
    attendees: 1,
  })

  const [allProjects, setAllProjects] = useState<any[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([])
  const [communityMembers, setCommunityMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newProject, setNewProject] = useState({
    title: "",
    startDate: "",
    dueDate: "",
    description: "",
    techStack: "",
    selectedMembers: [],
  })

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null)
  const [projectStatusUpdates, setProjectStatusUpdates] = useState<{ [key: number]: string }>({})

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true)
      try {
        const [projects, events, members] = await Promise.all([loadProjects(), loadEvents(), loadCommunityMembers()])

        const postsResponse = await fetch("/data/posts.json")
        const posts = await postsResponse.json()
        setCommunityPosts(posts)

        const savedLikes = localStorage.getItem("likedPosts")
        if (savedLikes) {
          setLikedPosts(new Set(JSON.parse(savedLikes)))
        }

        const savedStatusUpdates = localStorage.getItem("projectStatusUpdates")
        if (savedStatusUpdates) {
          setProjectStatusUpdates(JSON.parse(savedStatusUpdates))
        }

        const projectsWithDates = projects.map((project: any) => ({
          ...project,
          dateSort: new Date(project.dateSort),
        }))

        setAllProjects(projectsWithDates)
        setUpcomingEvents(events)
        setCommunityMembers(members)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadAllData()
  }, [])

  const sidebarItems = [
    { name: "Home", icon: Home },
    { name: "Add Project", icon: FolderPlus },
    { name: "Projects", icon: Users },
    { name: "Events", icon: CalendarDays },
    { name: "Community", icon: UserCheck },
  ]

  const filteredAndSortedProjects = allProjects
    .filter(
      (project) =>
        project.title.toLowerCase().includes(projectSearchQuery.toLowerCase()) &&
        (sortByStatus === "all" || project.status.toLowerCase() === sortByStatus.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortByDate === "newest") {
        return b.dateSort.getTime() - a.dateSort.getTime()
      } else {
        return a.dateSort.getTime() - b.dateSort.getTime()
      }
    })

  const handleNavigation = (itemName: string) => {
    setActiveNavItem(itemName)
    setShowAddProject(false)
    setShowAddEvent(false)
    setSidebarOpen(false)
    setMenuOpen(false)
  }

  const handleCreateProject = async () => {
    if (newProject.title && newProject.startDate && newProject.dueDate) {
      const projectToAdd = {
        id: allProjects.length + 1,
        title: newProject.title,
        status: "Planned",
        date: newProject.dueDate,
        startDate: newProject.startDate,
        dueDate: newProject.dueDate,
        dateSort: new Date(newProject.dueDate),
        members: newProject.selectedMembers.length,
        comments: 0,
        progress: 0,
        description: newProject.description,
        techStack: newProject.techStack,
        author: "Current User",
        memberAvatars: ["/diverse-person-portrait.png"],
        selectedMembers: newProject.selectedMembers,
      }

      const updatedProjects = [...allProjects, projectToAdd]
      setAllProjects(updatedProjects)

      await saveProjects(updatedProjects)

      setNewProject({
        title: "",
        startDate: "",
        dueDate: "",
        description: "",
        techStack: "",
        selectedMembers: [],
      })
      setShowAddProject(false)
      setActiveNavItem("Projects")
    }
  }

  const handleCreateEvent = async () => {
    if (newEvent.title && newEvent.date && newEvent.time && newEvent.project) {
      const eventToAdd = {
        id: upcomingEvents.length + 1,
        title: newEvent.title,
        date: newEvent.date,
        time: newEvent.time,
        project: newEvent.project,
        description: newEvent.description,
        attendees: newEvent.attendees,
        location: "TBD",
      }

      const updatedEvents = [...upcomingEvents, eventToAdd]
      setUpcomingEvents(updatedEvents)

      // Save to localStorage
      localStorage.setItem("events", JSON.stringify(updatedEvents))

      setNewEvent({
        title: "",
        date: "",
        time: "",
        project: "",
        description: "",
        attendees: 1,
      })
      setShowAddEvent(false)
      setActiveNavItem("Events")
    }
  }

  const handleCreatePost = () => {
    if (postTypeMode === "post" && newPost.content.trim()) {
      const postToAdd = {
        id: communityPosts.length + 1,
        author: "Current User",
        authorRole: "Team Member",
        authorAvatar: "/diverse-person-portrait.png",
        content: newPost.content,
        timestamp: "now",
        likes: 0,
        comments: 0,
        type: "post",
      }

      const updatedPosts = [postToAdd, ...communityPosts]
      setCommunityPosts(updatedPosts)
      localStorage.setItem("communityPosts", JSON.stringify(updatedPosts))

      setNewPost({
        title: "",
        content: "",
        type: "post",
      })
      setShowAddPost(false)
      setPostTypeMode(null)
    } else if (postTypeMode === "announcement" && newPost.title && newPost.content) {
      const postToAdd = {
        id: communityPosts.length + 1,
        author: "Current User",
        authorRole: "Team Member",
        authorAvatar: "/diverse-person-portrait.png",
        title: newPost.title,
        content: newPost.content,
        timestamp: "now",
        likes: 0,
        comments: 0,
        type: "announcement",
        attachments: announcementAttachments.map((file) => ({
          name: file.name,
          size: file.size,
        })),
      }

      const updatedPosts = [postToAdd, ...communityPosts]
      setCommunityPosts(updatedPosts)
      localStorage.setItem("communityPosts", JSON.stringify(updatedPosts))

      setNewPost({
        title: "",
        content: "",
        type: "announcement",
      })
      setAnnouncementAttachments([])
      setShowAddPost(false)
      setPostTypeMode(null)
    }
  }

  const handleToggleLike = (postId: number) => {
    const newLiked = new Set(likedPosts)
    const updatedPosts = communityPosts.map((post) => {
      if (post.id === postId) {
        if (newLiked.has(postId)) {
          newLiked.delete(postId)
          return { ...post, likes: Math.max(0, post.likes - 1) }
        } else {
          newLiked.add(postId)
          return { ...post, likes: post.likes + 1 }
        }
      }
      return post
    })

    setLikedPosts(newLiked)
    setCommunityPosts(updatedPosts)
    localStorage.setItem("communityPosts", JSON.stringify(updatedPosts))
    localStorage.setItem("likedPosts", JSON.stringify([...newLiked]))
  }

  const handleUpdateProjectStatus = (projectId: number, newStatus: string) => {
    const updatedProjects = allProjects.map((project) =>
      project.id === projectId ? { ...project, status: newStatus } : project,
    )
    setAllProjects(updatedProjects)

    const updatedStatusUpdates = {
      ...projectStatusUpdates,
      [projectId]: newStatus,
    }
    setProjectStatusUpdates(updatedStatusUpdates)
    localStorage.setItem("projectStatusUpdates", JSON.stringify(updatedStatusUpdates))
    saveProjects(updatedProjects)
  }

  const renderHomeView = () => {
    const statusCounts = {
      Planned: allProjects.filter((p) => p.status === "Planned").length,
      "In Progress": allProjects.filter((p) => p.status === "In Progress").length,
      Completed: allProjects.filter((p) => p.status === "Completed").length,
      "On Hold": allProjects.filter((p) => p.status === "On Hold").length,
    }

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value,
    }))

    const COLORS = {
      Planned: "#3b82f6",
      "In Progress": "#f59e0b",
      Completed: "#10b981",
      "On Hold": "#ef4444",
    }

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome to your project management dashboard</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <div className="text-2xl">📋</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allProjects.length}</div>
              <p className="text-xs text-muted-foreground">Active projects</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
              <div className="text-2xl">📅</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{upcomingEvents.length}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Team Members</CardTitle>
              <div className="text-2xl">👥</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{communityMembers.length}</div>
              <p className="text-xs text-muted-foreground">Active members</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <div className="text-2xl">📊</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {allProjects.length > 0 ? Math.round((statusCounts.Completed / allProjects.length) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Completed projects</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 20, right: 100, bottom: 20, left: 100 }}>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={70}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value} project(s)`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Projects by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip formatter={(value) => `${value} project(s)`} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {allProjects.slice(0, 3).map((project, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium">{project.title}</p>
                      <p className="text-sm text-gray-500">{project.author}</p>
                    </div>
                    <Badge variant="secondary">{project.status}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingEvents.slice(0, 3).map((event, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-gray-500">
                        {event.date} at {event.time}
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">{event.attendees} attendees</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const renderAddProjectView = () => (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <h2 className="text-2xl font-bold">Add New Project</h2>
          <p className="text-gray-600">Create a new project with all the necessary details</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title</Label>
            <Input
              id="title"
              placeholder="Enter project title"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={newProject.startDate}
                onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={newProject.dueDate}
                onChange={(e) => setNewProject({ ...newProject, dueDate: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your project"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="techStack">Tech Stack</Label>
            <Input
              id="techStack"
              placeholder="e.g., React, Node.js, MongoDB"
              value={newProject.techStack}
              onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Project Members</Label>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  id="customMember"
                  placeholder="Type member name and press Add"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget.value.trim()
                      if (input && !newProject.selectedMembers.includes(input)) {
                        setNewProject({
                          ...newProject,
                          selectedMembers: [...newProject.selectedMembers, input],
                        })
                        e.currentTarget.value = ""
                      }
                    }
                  }}
                />
                <Button
                  onClick={(e) => {
                    const input = (document.getElementById("customMember") as HTMLInputElement)?.value.trim()
                    if (input && !newProject.selectedMembers.includes(input)) {
                      setNewProject({
                        ...newProject,
                        selectedMembers: [...newProject.selectedMembers, input],
                      })
                      ;(document.getElementById("customMember") as HTMLInputElement).value = ""
                    }
                  }}
                  className="whitespace-nowrap"
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="border border-gray-200 rounded-md p-4 space-y-3 max-h-64 overflow-y-auto">
              {communityMembers.map((member, index) => (
                <div key={index} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`member-${index}`}
                    checked={newProject.selectedMembers.includes(member.name)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewProject({
                          ...newProject,
                          selectedMembers: [...newProject.selectedMembers, member.name],
                        })
                      } else {
                        setNewProject({
                          ...newProject,
                          selectedMembers: newProject.selectedMembers.filter((m) => m !== member.name),
                        })
                      }
                    }}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label htmlFor={`member-${index}`} className="ml-3 flex flex-col cursor-pointer flex-1">
                    <span className="font-medium text-sm">{member.name}</span>
                    <span className="text-xs text-gray-500">{member.role}</span>
                  </label>
                </div>
              ))}
            </div>
            {newProject.selectedMembers.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium mb-2">Selected Members ({newProject.selectedMembers.length}):</p>
                <div className="flex flex-wrap gap-2">
                  {newProject.selectedMembers.map((member, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {member}
                      <button
                        onClick={() => {
                          setNewProject({
                            ...newProject,
                            selectedMembers: newProject.selectedMembers.filter((m) => m !== member),
                          })
                        }}
                        className="ml-1 hover:text-red-600"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <Button onClick={handleCreateProject} className="flex-1">
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
            <Button variant="outline" onClick={() => setShowAddProject(false)} className="flex-1">
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderProjectsView = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search projects..."
              className="pl-10 bg-white border-gray-200"
              value={projectSearchQuery}
              onChange={(e) => setProjectSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent justify-start sm:justify-center">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Sort By Date</span>
                <span className="sm:hidden">Date: {sortByDate === "newest" ? "Newest" : "Oldest"}</span>
                <ChevronDown className="h-4 w-4 ml-auto sm:ml-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSortByDate("newest")}>Newest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortByDate("oldest")}>Oldest First</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAndSortedProjects.map((project, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-start justify-between pb-3">
              <div className="flex-1">
                <CardTitle className="text-lg">{project.title}</CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Badge className="mt-2 cursor-pointer hover:opacity-80 transition-opacity">
                      {project.status}
                      <ChevronDown className="h-3 w-3 ml-1" />
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleUpdateProjectStatus(project.id, "Planned")}>
                      Planned
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateProjectStatus(project.id, "In Progress")}>
                      In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateProjectStatus(project.id, "Completed")}>
                      Completed
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateProjectStatus(project.id, "On Hold")}>
                      On Hold
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-600">
                <p>
                  <span className="font-semibold">Author:</span> {project.author}
                </p>
                <p>
                  <span className="font-semibold">Due Date:</span> {project.dueDate}
                </p>
              </div>
              <div className="text-sm">
                <p className="font-semibold mb-1">Tech Stack:</p>
                <p className="text-gray-600">{project.techStack}</p>
              </div>
              <div className="text-sm">
                <p className="font-semibold mb-1">Description:</p>
                <p className="text-gray-600 line-clamp-2">{project.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{project.members} Members</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderAddEventView = () => (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <h2 className="text-2xl font-bold">Add New Event</h2>
          <p className="text-gray-600">Create a new event for your projects</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="event-title">Event Title</Label>
            <Input
              id="event-title"
              placeholder="Enter event title"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event-date">Event Date</Label>
              <Input
                id="event-date"
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-time">Event Time</Label>
              <Input
                id="event-time"
                type="time"
                value={newEvent.time}
                onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-project">Associated Project</Label>
            <select
              id="event-project"
              value={newEvent.project}
              onChange={(e) => setNewEvent({ ...newEvent, project: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a project</option>
              {allProjects.map((project, index) => (
                <option key={index} value={project.title}>
                  {project.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-description">Event Description</Label>
            <Textarea
              id="event-description"
              placeholder="Describe the event"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-attendees">Expected Attendees</Label>
            <Input
              id="event-attendees"
              type="number"
              min="1"
              value={newEvent.attendees}
              onChange={(e) => setNewEvent({ ...newEvent, attendees: Number.parseInt(e.target.value) })}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button onClick={handleCreateEvent} className="flex-1">
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
            <Button variant="outline" onClick={() => setShowAddEvent(false)} className="flex-1">
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderEventsView = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Upcoming Events</h2>
        <Button onClick={() => setShowAddEvent(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Event
        </Button>
      </div>

      {showAddEvent && renderAddEventView()}

      {!showAddEvent && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {upcomingEvents.map((event, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-lg">{event.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-semibold">Date:</span> {event.date}
                  </p>
                  <p>
                    <span className="font-semibold">Time:</span> {event.time}
                  </p>
                  <p>
                    <span className="font-semibold">Project:</span> {event.project}
                  </p>
                </div>
                <p className="text-sm text-gray-600">{event.description}</p>
                <Badge variant="secondary">{event.attendees} Attendees</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  const renderCommunityView = () => (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold">Community</h2>
        {!showAddPost && (
          <Button onClick={() => setShowAddPost(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        )}
      </div>

      {/* Type Selection View */}
      {showAddPost && !postTypeMode && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">What would you like to share?</h3>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => setPostTypeMode("post")}
              className="w-full h-20 flex flex-col items-start justify-center gap-1 hover:bg-blue-600"
            >
              <span className="font-semibold">Regular Post</span>
              <span className="text-xs font-normal">Share updates and messages with the team</span>
            </Button>
            <Button
              onClick={() => setPostTypeMode("announcement")}
              variant="outline"
              className="w-full h-20 flex flex-col items-start justify-center gap-1 hover:bg-gray-100"
            >
              <span className="font-semibold">Announcement</span>
              <span className="text-xs font-normal">Make an important announcement with title and attachments</span>
            </Button>
            <Button variant="outline" onClick={() => setShowAddPost(false)} className="w-full">
              Cancel
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Regular Post Form */}
      {showAddPost && postTypeMode === "post" && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Share with your team</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="What's on your mind? Share an update or message..."
              value={newPost.content}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              rows={4}
              className="resize-none"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleCreatePost} className="flex-1">
                Post
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddPost(false)
                  setPostTypeMode(null)
                  setNewPost({ title: "", content: "", type: "post" })
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Announcement Form */}
      {showAddPost && postTypeMode === "announcement" && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Create Announcement</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="announcement-title">Announcement Title</Label>
              <Input
                id="announcement-title"
                placeholder="Enter announcement title"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="announcement-content">Announcement Content</Label>
              <Textarea
                id="announcement-content"
                placeholder="Write your announcement here..."
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Attachments Section */}
            <div className="space-y-2">
              <Label htmlFor="attachments">Upload Attachments</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition-colors">
                <input
                  id="attachments"
                  type="file"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    setAnnouncementAttachments([...announcementAttachments, ...files])
                  }}
                  className="hidden"
                />
                <label htmlFor="attachments" className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">Click to upload or drag files</span>
                  <span className="text-xs text-gray-500">Supported file formats: PDF, DOC, XLS, IMG</span>
                </label>
              </div>

              {announcementAttachments.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Attached Files:</p>
                  <div className="space-y-1">
                    {announcementAttachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm truncate">{file.name}</span>
                        <button
                          onClick={() => {
                            setAnnouncementAttachments(announcementAttachments.filter((_, i) => i !== index))
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleCreatePost} className="flex-1">
                Post Announcement
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddPost(false)
                  setPostTypeMode(null)
                  setNewPost({ title: "", content: "", type: "announcement" })
                  setAnnouncementAttachments([])
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Community Feed */}
      <div className="space-y-4">
        {communityPosts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">No posts yet. Be the first to share something!</p>
            </CardContent>
          </Card>
        ) : (
          communityPosts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                {/* Post Header */}
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex-shrink-0 overflow-hidden">
                    <img
                      src={post.authorAvatar || "/placeholder.svg"}
                      alt={post.author}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-semibold text-sm break-words">{post.author}</p>
                        <p className="text-xs text-gray-500">{post.authorRole}</p>
                      </div>
                      {post.type === "announcement" && (
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-100 w-fit">Announcement</Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Post Title (for announcements) */}
                {post.title && <h3 className="font-bold text-lg mb-2 break-words">{post.title}</h3>}

                {/* Post Content */}
                <p className="text-sm text-gray-700 mb-4 whitespace-pre-wrap break-words">{post.content}</p>

                {/* Attachments */}
                {post.attachments && post.attachments.length > 0 && (
                  <div className="mb-4 space-y-2 bg-gray-50 p-3 rounded">
                    <p className="text-xs font-semibold text-gray-600">Attachments:</p>
                    {post.attachments.map((attachment, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-gray-600">
                        <span>📎</span>
                        <span className="truncate">{attachment.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Post Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 text-xs text-gray-500 pt-4 border-t border-gray-100">
                  <span className="order-2 sm:order-1">{post.timestamp}</span>
                  <div className="flex gap-4 order-1 sm:order-2">
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      className={`flex items-center gap-1 transition-colors ${
                        likedPosts.has(post.id) ? "text-red-600 font-medium" : "hover:text-red-600"
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={likedPosts.has(post.id) ? "currentColor" : "none"} />
                      {post.likes > 0 && <span>{post.likes}</span>}
                    </button>
                    <button className="hover:text-blue-600 transition-colors flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {post.comments > 0 && <span>{post.comments}</span>}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Team Members Sidebar (Hidden on smaller screens, shown on larger) */}
      <div className="hidden lg:block border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold mb-4">Team Members Online</h3>
        <div className="space-y-3">
          {communityMembers
            .filter((member) => member.status === "online")
            .map((member, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-300 flex-shrink-0 overflow-hidden relative">
                  <img
                    src={member.avatar || "/placeholder.svg"}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-white"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 truncate">{member.role}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
      {/* Mobile Team Members View */}
      <div className="lg:hidden border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold mb-4">Team Members Online</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {communityMembers
            .filter((member) => member.status === "online")
            .map((member, index) => (
              <div key={index} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-gray-300 overflow-hidden relative">
                  <img
                    src={member.avatar || "/placeholder.svg"}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                </div>
                <div className="text-center min-w-0">
                  <p className="text-xs font-medium truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 truncate">{member.role}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "block" : "hidden"} md:flex flex-col w-full md:w-64 bg-white border-r border-gray-200 p-4 fixed md:relative z-40 h-screen md:h-auto`}
      >
        <Button onClick={() => setSidebarOpen(false)} className="absolute right-4 top-4 md:hidden">
          <X className="h-4 w-4" />
        </Button>
        <div className="space-y-4 mt-12 md:mt-0">
          {sidebarItems.map((item) => (
            <Button
              key={item.name}
              variant={activeNavItem === item.name ? "default" : "outline"}
              onClick={() => handleNavigation(item.name)}
              className="w-full flex items-center gap-2 justify-start"
            >
              {item.icon && <item.icon className="h-4 w-4" />}
              {item.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full">
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between md:hidden">
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleNavigation("Home")}>
                <Home className="h-4 w-4 mr-2" />
                Home
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation("Add Project")}>
                <FolderPlus className="h-4 w-4 mr-2" />
                Add Project
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation("Projects")}>
                <Users className="h-4 w-4 mr-2" />
                Projects
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation("Events")}>
                <CalendarDays className="h-4 w-4 mr-2" />
                Events
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation("Community")}>
                <UserCheck className="h-4 w-4 mr-2" />
                Community
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          {activeNavItem === "Home" && renderHomeView()}
          {activeNavItem === "Add Project" && renderAddProjectView()}
          {activeNavItem === "Projects" && renderProjectsView()}
          {activeNavItem === "Events" && renderEventsView()}
          {activeNavItem === "Community" && renderCommunityView()}
        </div>
      </div>

      {/* Sidebar Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 md:hidden z-30" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  )
}
