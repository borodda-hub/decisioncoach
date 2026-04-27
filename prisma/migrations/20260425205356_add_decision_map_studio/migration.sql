-- CreateEnum
CREATE TYPE "DiagramMode" AS ENUM ('PERSONAL', 'COACHING_SCENARIO', 'ASSIGNMENT', 'TEAM');

-- CreateEnum
CREATE TYPE "NodeKind" AS ENUM ('DECISION', 'UNCERTAINTY', 'VALUE', 'INFORMATION', 'OUTCOME', 'STAKEHOLDER', 'ASSUMPTION', 'COMMITMENT');

-- CreateEnum
CREATE TYPE "EdgeKind" AS ENUM ('INFLUENCE', 'INFORMATION', 'VALUE', 'DEPENDENCY');

-- CreateTable
CREATE TABLE "diagrams" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "mode" "DiagramMode" NOT NULL DEFAULT 'PERSONAL',
    "createdById" TEXT NOT NULL,
    "sessionId" TEXT,
    "cohortId" TEXT,
    "assignmentId" TEXT,
    "snapshotJson" JSONB NOT NULL,
    "layoutJson" JSONB NOT NULL,
    "dqScores" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "diagrams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagram_nodes" (
    "id" TEXT NOT NULL,
    "diagramId" TEXT NOT NULL,
    "kind" "NodeKind" NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "dqTags" TEXT[],
    "confidence" DOUBLE PRECISION,
    "data" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diagram_nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagram_edges" (
    "id" TEXT NOT NULL,
    "diagramId" TEXT NOT NULL,
    "kind" "EdgeKind" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "label" TEXT,
    "rationale" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diagram_edges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagram_versions" (
    "id" TEXT NOT NULL,
    "diagramId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "snapshotJson" JSONB NOT NULL,
    "dqScores" JSONB NOT NULL,
    "authoredById" TEXT NOT NULL,
    "changeSummary" TEXT,
    "promptVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diagram_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagram_comments" (
    "id" TEXT NOT NULL,
    "diagramId" TEXT NOT NULL,
    "nodeId" TEXT,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diagram_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assignments" (
    "id" TEXT NOT NULL,
    "cohortId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "rubricJson" JSONB NOT NULL,
    "dueAt" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "diagrams_sessionId_key" ON "diagrams"("sessionId");

-- CreateIndex
CREATE INDEX "diagrams_createdById_idx" ON "diagrams"("createdById");

-- CreateIndex
CREATE INDEX "diagrams_cohortId_idx" ON "diagrams"("cohortId");

-- CreateIndex
CREATE INDEX "diagrams_assignmentId_idx" ON "diagrams"("assignmentId");

-- CreateIndex
CREATE INDEX "diagram_nodes_diagramId_kind_idx" ON "diagram_nodes"("diagramId", "kind");

-- CreateIndex
CREATE INDEX "diagram_edges_diagramId_idx" ON "diagram_edges"("diagramId");

-- CreateIndex
CREATE INDEX "diagram_edges_sourceId_idx" ON "diagram_edges"("sourceId");

-- CreateIndex
CREATE INDEX "diagram_edges_targetId_idx" ON "diagram_edges"("targetId");

-- CreateIndex
CREATE INDEX "diagram_versions_diagramId_idx" ON "diagram_versions"("diagramId");

-- CreateIndex
CREATE UNIQUE INDEX "diagram_versions_diagramId_versionNumber_key" ON "diagram_versions"("diagramId", "versionNumber");

-- CreateIndex
CREATE INDEX "diagram_comments_diagramId_idx" ON "diagram_comments"("diagramId");

-- CreateIndex
CREATE INDEX "assignments_cohortId_idx" ON "assignments"("cohortId");

-- AddForeignKey
ALTER TABLE "diagrams" ADD CONSTRAINT "diagrams_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagrams" ADD CONSTRAINT "diagrams_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagrams" ADD CONSTRAINT "diagrams_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "cohorts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagrams" ADD CONSTRAINT "diagrams_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_nodes" ADD CONSTRAINT "diagram_nodes_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "diagrams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_edges" ADD CONSTRAINT "diagram_edges_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "diagrams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_edges" ADD CONSTRAINT "diagram_edges_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "diagram_nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_edges" ADD CONSTRAINT "diagram_edges_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "diagram_nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_versions" ADD CONSTRAINT "diagram_versions_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "diagrams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_versions" ADD CONSTRAINT "diagram_versions_authoredById_fkey" FOREIGN KEY ("authoredById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_comments" ADD CONSTRAINT "diagram_comments_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "diagrams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagram_comments" ADD CONSTRAINT "diagram_comments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "cohorts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
