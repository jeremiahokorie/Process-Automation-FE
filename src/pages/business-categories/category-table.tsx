import { useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { CirclePlus, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { BusinessCategory } from "@/api/business/types";
import useDeleteBusinessCategory from "@/api/business/use-delete-business-category";
import useGetBusinessCategories from "@/api/business/use-get-business-categories";
import useMutateBusinessCategory from "@/api/business/use-mutate-business-category";
import DeleteAlert from "@/components/ui/alert-dialog/delete-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import StatusFilter from "@/components/ui/table/status-filter";
import { useListFilter } from "@/hooks/use-client-filter";
import useGlobalProvider from "@/hooks/use-global-provider";
import useTableFilters from "@/hooks/use-table-filters";
import { getErrorMessage } from "@/lib/api-error";
import { SearchField } from "@/lib/client-filter";
import { EntityType, RequestMethod } from "@/types/enum";

type Row = BusinessCategory & { status: "ACTIVE" | "INACTIVE" };

const SEARCH_FIELDS: SearchField<Row>[] = [
  (row) => row.name,
  (row) => row.description,
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const plural = (count: number) =>
  count === 1 ? "1 business" : `${count} businesses`;

export default function CategoryTable() {
  const queryClient = useQueryClient();
  const { onModalOpen, onEdit } = useGlobalProvider();
  const { data, isLoading } = useGetBusinessCategories(true);
  const rows = useMemo<Row[]>(
    () =>
      (data ?? []).map((category) => ({
        ...category,
        status: category.active ? "ACTIVE" : "INACTIVE",
      })),
    [data],
  );

  const filters = useTableFilters<Row>({ fields: SEARCH_FIELDS });
  const { pageIndex, pageSize, offset } = filters;
  const table = useListFilter<Row>(rows, {
    keep: filters.keep,
    pageIndex,
    pageSize,
  });

  const reload = () =>
    queryClient.invalidateQueries({
      queryKey: [QueryKeys.GET_BUSINESS_CATEGORIES],
    });

  // Activate and deactivate.
  const {
    mutate: saveCategory,
    isPending: isToggling,
    error: toggleError,
    reset: resetToggle,
  } = useMutateBusinessCategory();
  const [toDeactivate, setToDeactivate] = useState<BusinessCategory>();
  const setActive = (category: BusinessCategory, active: boolean) =>
    saveCategory(
      {
        requestMethod: RequestMethod.PUT,
        id: category.id,
        requestPayload: { active },
      },
      {
        onSuccess: () => {
          toast.success(
            `${category.name} is ${active ? "active" : "inactive"} now`,
          );
          setToDeactivate(undefined);
          reload();
        },
        onError: (err) => {
          // The dialog shows the error when one is open.
          if (!toDeactivate) toast.error(getErrorMessage(err));
          reload();
        },
      },
    );
  const toggle = (category: BusinessCategory) => {
    if (category.active && category.businessCount > 0) {
      resetToggle();
      setToDeactivate(category);
    } else {
      setActive(category, !category.active);
    }
  };

  // Delete.
  const {
    mutate: deleteCategory,
    isPending: isDeleting,
    error: deleteError,
    reset: resetDelete,
  } = useDeleteBusinessCategory();
  const [toDelete, setToDelete] = useState<BusinessCategory>();
  const closeDelete = () => {
    setToDelete(undefined);
    resetDelete();
  };
  const handleDelete = () => {
    if (!toDelete) return;
    deleteCategory(toDelete.id, {
      onSuccess: () => {
        toast.success(`${toDelete.name} was deleted`);
        closeDelete();
        reload();
      },
      // A 409 means a business was registered in it meanwhile.
      onError: reload,
    });
  };

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        id: "serialNumber",
        header: "#",
        cell: ({ row }) => (
          <span className="font-bold">{offset + row.index + 1}</span>
        ),
      },
      { accessorKey: "name", header: "Name" },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => row.original.description || "None",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={row.original.active ? "success" : "outline"}
            className={row.original.active ? "" : "bg-gray-100 text-gray-600"}
          >
            {row.original.active ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      { accessorKey: "businessCount", header: "Businesses" },
      {
        id: "action",
        header: "",
        cell: ({ row }) => {
          const category = row.original;
          return (
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                label={category.active ? "Deactivate" : "Activate"}
                disabled={isToggling}
                onClick={() => toggle(category)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
                title="Edit"
                aria-label={`Edit ${category.name}`}
                onClick={() =>
                  onEdit({
                    data: category,
                    entity: EntityType.BUSINESS_CATEGORY,
                  })
                }
              >
                <Pencil size={16} />
              </Button>
              {category.businessCount === 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  title="Delete"
                  aria-label={`Delete ${category.name}`}
                  onClick={() => setToDelete(category)}
                >
                  <Trash2 size={16} className="text-red-600" />
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    // toggle and onEdit are new functions on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offset, isToggling],
  );

  return (
    <div>
      <section className="my-5 flex justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Business categories</h2>
          <p className="text-sm text-gray-600">
            Applicants choose one when they register a business. Deactivating a
            category takes it off the form; businesses already in it keep it.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            className="group flex items-center gap-2 active:bg-blue-200"
            onClick={() => onModalOpen(EntityType.BUSINESS_CATEGORY)}
            variant="outline"
            size="lg"
            label="New category"
            icon={CirclePlus}
          />
        </div>
      </section>
      <DataTableSSR
        data={table.rows}
        pageCount={table.pageCount}
        totalRecords={table.totalRecords}
        columns={columns}
        isLoading={isLoading}
        pagination={filters.pagination}
        setPagination={filters.setPagination}
        pageSizeOptions={[5, 10, 20, 30, 50]}
        setSearchText={filters.setSearch}
        searchPlaceholder="Search name or description"
        toolbar={
          <StatusFilter
            value={filters.status}
            onChange={filters.setStatus}
            options={STATUS_OPTIONS}
          />
        }
      />
      <DeleteAlert
        open={!!toDeactivate}
        title="Deactivate category"
        description={`${plural(toDeactivate?.businessCount ?? 0)} use ${toDeactivate?.name}. They keep it, but applicants can no longer choose it.`}
        actionLabel="Deactivate"
        error={
          toggleError
            ? getErrorMessage(
                toggleError,
                "Could not deactivate this category.",
              )
            : undefined
        }
        isPending={isToggling}
        handleClose={() => setToDeactivate(undefined)}
        handleDelete={() => toDeactivate && setActive(toDeactivate, false)}
      />
      <DeleteAlert
        open={!!toDelete}
        title="Delete category"
        description={`${toDelete?.name ?? "This category"} will be removed. This cannot be undone.`}
        error={
          deleteError
            ? getErrorMessage(deleteError, "Could not delete this category.")
            : undefined
        }
        isPending={isDeleting}
        handleClose={closeDelete}
        handleDelete={handleDelete}
      />
    </div>
  );
}
