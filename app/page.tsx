'use client';

import React, { useState, useMemo } from 'react';
import { useFirestore } from '@/components/providers/FirestoreProvider';
import ProjectCard from '@/components/features/ProjectCard';
import ProjectFormModal from '@/components/features/ProjectFormModal';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Plus, FolderKanban, DollarSign, PieChart, LayoutDashboard } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Project } from '@/hooks/useFirestoreSync';
import { useRouter } from 'next/navigation';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function Dashboard() {
  const { projects, expenses, isAuthReady } = useFirestore();
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
  const router = useRouter();

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  };

  const handleDeleteProject = async (id: string) => {
    if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (error) {
        console.error('Error deleting project:', error);
        alert('Failed to delete project');
      }
    }
  };

  const handleCloseModal = () => {
    setEditingProject(undefined);
    setIsProjectModalOpen(false);
  };

  const projectList = projects || [];
  const totalProjects = projectList.length;
  const completed = projectList.filter(p => p.status === 'Completed').length;
  const totalBudget = projectList.reduce((a, b) => a + b.budget, 0);
  const totalSpent = expenses.reduce((a, b) => a + b.amount, 0);

  const StatCard = ({ title, value, icon: Icon, trend }: any) => (
    <Card>
      <div className="flex flex-col space-y-1.5 p-6 pb-2">
        <div className="flex flex-row items-center justify-between space-y-0">
          <h3 className="text-sm font-medium text-slate-300">{title}</h3>
          <Icon className="h-4 w-4 text-slate-400" />
        </div>
      </div>
      <div className="p-6 pt-0">
        <div className="text-2xl font-bold text-white">{value}</div>
        <p className="text-xs text-slate-400 mt-1 font-medium">{trend}</p>
      </div>
    </Card>
  );

  if (!isAuthReady) {
    return <div className="flex items-center justify-center h-full text-white">Loading...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Dashboard</h2>
          <p className="text-slate-400 font-medium">Overview of your projects and financial health.</p>
        </div>
        <Button onClick={() => setIsProjectModalOpen(true)} className="shadow-lg shadow-emerald-900/20">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Projects" value={totalProjects} icon={FolderKanban} trend="+2 from last month" />
        <StatCard title="Total Budget" value={formatCurrency(totalBudget)} icon={DollarSign} trend="+10.5% from last month" />
        <StatCard title="Total Spent" value={formatCurrency(totalSpent)} icon={PieChart} trend="+4.3% from last month" />
        <StatCard title="Completed" value={completed} icon={LayoutDashboard} trend="Solid progress" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold tracking-tight text-white">Recent Projects</h3>
          <Button variant="ghost" size="sm" onClick={() => router.push('/projects')} className="text-slate-400 hover:text-white">View All</Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projectList.slice(0, 6).map(project => {
            const spent = expenses.filter(e => e.projectId === project.id).reduce((a, b) => a + b.amount, 0);
            return (
              <ProjectCard
                key={project.id}
                project={project}
                spent={spent}
                onViewDetails={(id) => router.push(`/projects/${id}`)}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
              />
            );
          })}
        </div>
      </div>

      <ProjectFormModal
        isOpen={isProjectModalOpen}
        onClose={handleCloseModal}
        initialProject={editingProject}
      />
    </div>
  );
}
