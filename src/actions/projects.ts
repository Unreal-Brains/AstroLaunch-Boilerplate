import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import { db } from '../lib/db';
import { projects } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

export const projectsActions = {
    createProject: defineAction({
        accept: 'form',
        input: z.object({
            name: z.string().min(1),
            description: z.string().optional(),
        }),
        handler: async (input, context) => {
            if (!context.locals.user) {
                throw new ActionError({ code: 'UNAUTHORIZED' });
            }

            const [newProject] = await db.insert(projects).values({
                name: input.name,
                description: input.description,
                userId: context.locals.user.id,
            }).returning();

            return newProject;
        },
    }),
    deleteProject: defineAction({
        accept: 'form',
        input: z.object({
            id: z.number(),
        }),
        handler: async (input, context) => {
            if (!context.locals.user) {
                throw new ActionError({ code: 'UNAUTHORIZED' });
            }

            // Verify ownership
            const project = await db.query.projects.findFirst({
                where: (table, { and, eq }) => and(eq(table.id, input.id), eq(table.userId, context.locals.user!.id))
            });

            if (!project) {
                throw new ActionError({ code: "NOT_FOUND" });
            }

            await db.delete(projects).where(eq(projects.id, input.id));
            return { success: true };
        }
    })
};


