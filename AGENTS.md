<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:design-skill -->
# Design Guidelines

Whenever you are working on the UI or styling components, you MUST adhere to the following design system:

## Color Palette
Always use these exact brand colors instead of default or generic colors (like orange, generic blue, or red):
- `brand-1`: #9CB080 (Light Sage Green)
- `brand-2`: #618764 (Medium Green)
- `brand-3`: #2B5748 (Dark Green / Primary Button Color in Light Mode)
- `brand-4`: #273338 (Charcoal / Very Dark Green)

## Styling Rules
1. **Primary Elements**: Use `#2B5748` for primary buttons and CTAs. Do not use orange or other unapproved colors.
2. **Dark Mode**: Use `#9CB080` for primary buttons in dark mode to ensure proper contrast against dark backgrounds.
3. **Consistency**: Use Tailwind CSS variables (`text-brand-3`, `bg-primary`, etc.) instead of hardcoded hex values in your JSX.
4. **Premium Aesthetics**: Ensure all UI elements use smooth gradients, proper spacing, rounded corners (Shadcn defaults), and modern typography.
<!-- END:design-skill -->
