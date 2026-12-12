import { QuestionManager } from "@/components/question-manager"

export default function QuestionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Question Bank</h1>
        <p className="text-muted-foreground">Manage quiz questions with LaTeX support</p>
      </div>
      <QuestionManager />
    </div>
  )
}
