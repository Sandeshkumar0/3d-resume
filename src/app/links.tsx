import { pdf, github, linkedin, email } from "../data/resume";
export function Links() {
  return (
    <div className="flex flex-wrap gap-6 my-6 text-[#edbd77]">
      <a href={"mailto:" + email}>Email ↗</a>
      <a href={github}>GitHub ↗</a>
      <a href={linkedin}>LinkedIn ↗</a>
      <a href="https://sandesh-portfolio-seven.vercel.app/">Portfolio ↗</a>
      <a download href={pdf}>
        Download PDF ↓
      </a>
    </div>
  );
}
