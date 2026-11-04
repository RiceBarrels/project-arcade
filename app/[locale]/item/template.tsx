// The page transition of app/[locale]/template.tsx, one level down: that one
// only remounts when the first segment changes, so moving inside this section
// (a list to its detail, a page to its child) would otherwise swap the page
// and the phone bars with no transition at all.
export { default } from "@/app/[locale]/template";
