import { Questionnaire } from "@/components/Questionnaire";

export default function Page() {
  return (
    <>
      <noscript>
        <p className="container">Ce questionnaire a besoin de JavaScript pour enregistrer vos réponses.</p>
      </noscript>
      <Questionnaire />
    </>
  );
}
