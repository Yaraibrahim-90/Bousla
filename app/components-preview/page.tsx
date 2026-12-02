import { BackButton, Button, Card, Chip, Option, ProgressRing, TaskCard } from "@/components/ui";

export default function Preview() {
  return (
    <main className="screen">
      <div className="screen-body">
        <div className="row"><BackButton href="/" /><h1>المكونات</h1></div>
        <Button href="/">زرار أساسي</Button>
        <Button href="/" ghost>زرار ثانوي</Button>
        <div className="chips"><Chip selected>مختار</Chip><Chip>عادي</Chip></div>
        <Option title="خيار مختار" sub="وصف قصير" selected />
        <Option title="خيار عادي" />
        <Card variant="info">بطاقة معلومة</Card>
        <Card variant="dashed">بطاقة فاضية</Card>
        <ProgressRing percent={42} />
        <TaskCard n={1} kind="فيديو" title="مقدمة بايثون وتثبيتها" detail="الجزء من 0:00 لحد 25:10" minutes={25} />
      </div>
    </main>
  );
}
