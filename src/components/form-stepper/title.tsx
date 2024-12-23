type Props = {
  title: string;
  description?: string;
};

export default function Title({ title, description = "" }: Props) {
  return (
    <div className="flex gap-2 flex-col">
      <h2 className="font-bold text-2xl text-blue-500"> {title} </h2>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
