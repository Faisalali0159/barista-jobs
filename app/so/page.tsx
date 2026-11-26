import SitePage, { siteMetadata } from "../components/site-page";

// Somali version of the public site: baristajobs.so/so
export const generateMetadata = () => siteMetadata("so");

export default function HomeSomali() {
  return <SitePage lang="so" />;
}
