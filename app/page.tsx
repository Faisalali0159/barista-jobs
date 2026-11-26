import SitePage, { siteMetadata } from "./components/site-page";

export const generateMetadata = () => siteMetadata("en");

export default function Home() {
  return <SitePage lang="en" />;
}
