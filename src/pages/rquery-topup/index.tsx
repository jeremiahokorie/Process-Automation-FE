import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";

const RequeryTopUp = () => {
  return (
    <section>
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Requery Topup</p>
          <p className="text-sm text-gray-500">This is to requery topup</p>
        </div>
      </div>
    </section>
  );
};

export default RequeryTopUp;
