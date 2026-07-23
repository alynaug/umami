"use client";

import { use } from "react";

import { ConsumablesPage } from "@/data/consumables";

const ConsumableList = ({
  consumablesPromise,
}: {
  consumablesPromise: Promise<ConsumablesPage>;
}) => {
  const consumables = use(consumablesPromise);
  console.log("consumables", consumables);
  return <div>ConsumableList</div>;
};

export default ConsumableList;
