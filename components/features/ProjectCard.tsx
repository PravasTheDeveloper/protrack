import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Progress from '../ui/Progress';
import Badge from '../ui/Badge';
import { Calendar, Eye, Edit2, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Project } from '@/hooks/useFirestoreSync';
import { useRouter } from 'next/navigation';

interface ProjectCardProps {
    project: Project;
    spent: number;
    onViewDetails: (id: string) => void;
    onEdit: (project: Project) => void;
    onDelete: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, spent, onViewDetails, onEdit, onDelete }) => {
    const router = useRouter();
    const percent = project.budget > 0 ? (spent / project.budget) * 100 : 0;

    const statusVariant = (status: string) => {
        switch (status) {
            case 'Completed': return 'success';
            case 'Delayed': return 'destructive';
            case 'On Hold': return 'warning';
            default: return 'default';
        }
    };

    return (
        <Card
            className="hover:border-slate-600 transition-colors cursor-pointer group relative"
            onClick={() => router.push(`/projectwork/${project.id}`)}
        >
            <div className="flex flex-col space-y-1.5 p-6 pb-3">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-base font-bold text-white">{project.name}</h3>
                        <div className="flex items-center gap-2 mt-1.5">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            <p className="text-xs text-slate-400 font-medium">{project.deadline}</p>
                        </div>
                    </div>
                    <Badge variant={statusVariant(project.status)}>
                        {project.status}
                    </Badge>
                </div>
            </div>
            <div className="p-6 pt-0">
                <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-medium">Budget</span>
                        <span className="text-white font-bold">{formatCurrency(project.budget)}</span>
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-slate-400 font-medium">
                            <span>Progress</span>
                            <span>{percent.toFixed(0)}%</span>
                        </div>
                        <Progress value={spent} max={project.budget} />
                    </div>
                </div>
                <div className="mt-4 flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-10 w-10 p-0 text-slate-400 hover:text-white hover:bg-slate-800"
                        onClick={(e) => { e.stopPropagation(); onViewDetails(project.id); }}
                        title="View Details"
                    >
                        <Eye className="h-7 w-7" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-10 w-10 p-0 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10"
                        onClick={(e) => { e.stopPropagation(); onEdit(project); }}
                        title="Edit Project"
                    >
                        <Edit2 className="h-7 w-7" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-10 w-10 p-0 text-slate-400 hover:text-red-400 hover:bg-red-400/10"
                        onClick={(e) => { e.stopPropagation(); onDelete(project.id); }}
                        title="Delete Project"
                    >
                        <Trash2 className="h-7 w-7" />
                    </Button>
                </div>
            </div>
        </Card>
    );
};

export default ProjectCard;
