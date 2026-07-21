import useGetUsers from "@/api/users/use-get-users";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import useGlobalProvider from "@/hooks/use-global-provider";
import { EntityType } from "@/types/enum";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { CirclePlus, SquarePen } from "lucide-react";
import { useMemo, useState } from "react";

const UsersTable = () => {
  const { onModalOpen, onEdit } = useGlobalProvider();
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const fetchDataOptions = useMemo(() => {
    const params: any = {
      page: pageIndex + 1,
      size: pageSize,
    };

    return params;
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetUsers(fetchDataOptions);

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          const serialNumber = row.index + 1;
          return <span className="font-bold uppercase">{serialNumber}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "firstName",
        header: "First Name",
        cell: ({ row }: any) => {
          const { firstName } = row.original;
          return <span>{firstName || "N/A"}</span>;
        },
      },
      {
        accessorKey: "lastName",
        header: "Last Name",
        cell: ({ row }: any) => {
          const { lastName } = row.original;
          return <span>{lastName || "N/A"}</span>;
        },
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "phoneNumber",
        header: "Phone Number",
        cell: ({ row }: any) => {
          const { phoneNumber } = row.original;
          return <span>{phoneNumber || "N/A"}</span>;
        },
      },
      {
        accessorKey: "address",
        header: "Address",
        cell: ({ row }: any) => {
          const { address } = row.original;
          return <span>{address || "N/A"}</span>;
        },
      },
      {
        header: "",
        id: "action",
        cell: ({ row }) => {
          return (
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 rounded-full"
              onClick={() =>
                onEdit({
                  data: row?.original,
                  entity: EntityType.USERS,
                })
              }
              type="button"
            >
              <SquarePen className="text-blue-600" />
            </Button>
          );
        },
      },
    ],
    [onEdit],
  );

  return (
    <div>
      <section className="my-5 flex justify-between bg-gray-100">
        <div>
          <h2 className="text-2xl font-semibold">
            Manage All Registered Users
          </h2>
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            className="group flex items-center gap-2 active:bg-blue-200"
            onClick={() => onModalOpen(EntityType.USERS)}
            variant="outline"
            size="lg"
            label="New User"
            icon={CirclePlus}
          />
        </div>
      </section>
      <div>
        <DataTableSSR
          data={data?.content || []}
          pageCount={data?.totalPages}
          totalRecords={data?.totalElements}
          columns={columns}
          isLoading={isLoading}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </div>
    </div>
  );
};

export default UsersTable;
