'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Container from '../ui/Container';
import { Project, ProjectGroup, GROUP_LABELS } from '@/data/portfolio';

interface WorkGridProps {
  projects: Project[];
}

type CategoryFilter = ProjectGroup | 'all';

const CATEGORY_KEYS: CategoryFilter[] = [
  'all',
  'rugs',
  'clothing',
  'shoes',
  'other',
];

export const WorkGrid: React.FC<WorkGridProps> = ({ projects }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawCat = searchParams.get('category');
  const currentCategory: CategoryFilter =
    rawCat && ['rugs', 'clothing', 'shoes', 'other'].includes(rawCat)
      ? (rawCat as ProjectGroup)
      : 'all';

  const handleCategorySelect = (cat: ProjectGroup | 'all') => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === 'all') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ''}`, { scroll: false });
  };

  // Filtered projects
  const filteredProjects = useMemo(() => {
    if (currentCategory === 'all') return projects;
    return projects.filter((p) => p.group === currentCategory);
  }, [projects, currentCategory]);

  // Counts per category
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: projects.length };
    for (const p of projects) {
      map[p.group] = (map[p.group] || 0) + 1;
    }
    return map;
  }, [projects]);

  return (
    <div>
      {/* Filter Bar */}
      <div className="bg-white border-b border-line py-5">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Filter chips (swipeable row on mobile) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-5 px-5 sm:mx-0 sm:px-0">
              {CATEGORY_KEYS.map((catKey) => {
                const label =
                  catKey === 'all' ? 'All' : GROUP_LABELS[catKey as ProjectGroup];
                const count = counts[catKey] || 0;
                const isSelected = currentCategory === catKey;

                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => handleCategorySelect(catKey)}
                    className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-ink text-white border-ink'
                        : 'bg-white text-ink border-line hover:border-ink/40'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`font-mono text-xs ${
                        isSelected ? 'text-white/70' : 'text-muted'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Total count badge */}
            <div className="font-mono text-xs uppercase tracking-[0.04em] text-muted hidden sm:block">
              Showing {filteredProjects.length} of {projects.length} stores
            </div>
          </div>
        </Container>
      </div>

      {/* Grid */}
      <div className="bg-paper py-14 sm:py-20 lg:py-24">
        <Container>
          {filteredProjects.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-lg text-muted">
                No projects found in this category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
              {filteredProjects.map((project) => {
                let hostname = '';
                try {
                  hostname = new URL(project.url).hostname.replace(/^www\./, '');
                } catch {
                  hostname = project.url
                    .replace(/^https?:\/\/(www\.)?/, '')
                    .replace(/\/.*$/, '');
                }

                return (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between border-b border-line pb-8 sm:border-b-0 sm:pb-0"
                  >
                    <div>
                      {/* Cover Card */}
                      <div className="relative aspect-[16/10] w-full rounded-[12px] overflow-hidden bg-[#E7E9E1] mb-5">
                        <Image
                          src={`/images/work/${project.id}-cover.jpg`}
                          alt={project.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>

                      {/* Group Label */}
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="font-mono text-xs uppercase tracking-[0.04em] text-muted">
                          {GROUP_LABELS[project.group]}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-2xl font-bold tracking-tight text-ink m-0 mb-2">
                        {project.name}
                      </h3>
                      <p className="text-[15px] text-body leading-relaxed m-0 mb-4">
                        {project.description}
                      </p>
                    </div>

                    {/* Metadata & Visit Link */}
                    <div className="pt-4 border-t border-line/60 flex items-center justify-between">
                      <span className="font-mono text-xs text-muted">
                        {project.platform}
                      </span>
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] font-semibold text-ink underline hover:text-forest transition-colors min-h-[44px] inline-flex items-center"
                      >
                        Visit {hostname}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Container>
      </div>
    </div>
  );
};

export default WorkGrid;
