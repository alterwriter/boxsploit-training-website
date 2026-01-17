import { DeliveryType, PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const courses = [
    {
        title: "Linux Hardening Bootcamp",
        slug: "linux-hardening-bootcamp",
        summary: "Intensive bootcamp for server hardening and security auditing.",
        description: "Hands-on hardening lab that guides you through baseline controls, SSH lockdown, firewall policies, and monitoring habits you can replicate in production.",
        category: "Infrastructure Security",
        level: "Intermediate",
        isPremium: true,
        price: 199,
        delivery: DeliveryType.HYBRID,
        youtubeId: "dQw4w9WgXcQ",
        practicalGuide: "Apply CIS-style benchmarks, verify SSH/SUDO policy, and document your hardened baseline.",
        coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
        modules: [
            {
                title: "Baseline Hardening Checklist",
                content: "Set up SSH, sudo, journald, and kernel params for secure defaults.",
                order: 1,
            },
            {
                title: "Network Guardrails",
                content: "Craft inbound/outbound rules, drop noisy services, and monitor exposure.",
                order: 2,
            },
            {
                title: "Monitoring and Audit",
                content: "Ship logs, build simple dashboards, and rehearse audit-ready evidence.",
                order: 3,
            },
        ],
    },
    {
        title: "API Defense Lab",
        slug: "api-defense-lab",
        summary: "Build resilient API protections with threat modeling and runtime guardrails.",
        description: "Lab-first course that walks through abuse cases, JWT validation, rate limits, and anomaly detection with practical playbooks.",
        category: "AppSec",
        level: "Intermediate",
        isPremium: true,
        price: 249,
        delivery: DeliveryType.VIDEO,
        youtubeId: "9bZkp7q19f0",
        coverImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
        modules: [
            {
                title: "Threat Modeling for APIs",
                content: "Trace critical flows, tokens, and abuse cases to drive controls.",
                order: 1,
                videoId: "9bZkp7q19f0",
            },
            {
                title: "Runtime Protections",
                content: "Implement JWT validation, rotation, and scoped permissions.",
                order: 2,
            },
            {
                title: "Traffic Quality",
                content: "Rate limits, WAF-style rules, and anomaly alerts tuned for APIs.",
                order: 3,
            },
        ],
    },
    {
        title: "Incident Response Drills",
        slug: "incident-response-drills",
        summary: "Run tabletop and live-fire drills to tighten escalation and recovery.",
        description: "Purpose-built scenarios that test escalation matrices, on-call readiness, and postmortem habits so teams stay calm during chaos.",
        category: "Operations",
        level: "Foundation",
        isPremium: false,
        delivery: DeliveryType.PRACTICAL,
        coverImage: "https://images.unsplash.com/photo-1517248143341-42e4e79bc05d?auto=format&fit=crop&w=1200&q=80",
        modules: [
            {
                title: "Escalation Matrix Refresh",
                content: "Audit contacts, channels, and fallback rules for high-severity events.",
                order: 1,
            },
            {
                title: "Simulation Run",
                content: "Execute a timed drill with injects, logging all key actions.",
                order: 2,
            },
            {
                title: "Postmortem Habits",
                content: "Capture learnings, owners, and follow-ups with a lean template.",
                order: 3,
            },
        ],
    },
];
async function main() {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@boxsploitlabs.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin1234!";
    const adminName = process.env.ADMIN_NAME || "Boxsploit Admin";
    const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.upsert({
        where: { email: adminEmail },
        update: {
            name: adminName,
            passwordHash: adminPasswordHash,
            role: UserRole.ADMIN,
        },
        create: {
            email: adminEmail,
            name: adminName,
            passwordHash: adminPasswordHash,
            role: UserRole.ADMIN,
        },
    });
    for (const course of courses) {
        await prisma.course.upsert({
            where: { slug: course.slug },
            update: {
                title: course.title,
                summary: course.summary,
                description: course.description,
                category: course.category,
                level: course.level,
                isPremium: course.isPremium,
                price: course.price ?? null,
                delivery: course.delivery,
                youtubeId: course.youtubeId,
                practicalGuide: course.practicalGuide,
                coverImage: course.coverImage,
                published: true,
                modules: {
                    deleteMany: {},
                    create: course.modules,
                },
            },
            create: {
                title: course.title,
                slug: course.slug,
                summary: course.summary,
                description: course.description,
                category: course.category,
                level: course.level,
                isPremium: course.isPremium,
                price: course.price ?? null,
                delivery: course.delivery,
                youtubeId: course.youtubeId,
                practicalGuide: course.practicalGuide,
                coverImage: course.coverImage,
                modules: {
                    create: course.modules,
                },
            },
        });
    }
}
main()
    .catch((error) => {
    console.error("Seeding failed", error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map