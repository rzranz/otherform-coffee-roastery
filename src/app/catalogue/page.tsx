"use client";

import React, { useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { BeanCatalog } from "@/components/BeanCatalog";
import { BeanDetailModal } from "@/components/BeanDetailModal";
import type { CoffeeBean } from "@/data/beans";

export default function CataloguePage() {
  const [selectedBean, setSelectedBean] = useState<CoffeeBean | null>(null);

  return (
    <SiteShell darkNavbar>
      <BeanCatalog onInspectBean={setSelectedBean} />
      <BeanDetailModal bean={selectedBean} onClose={() => setSelectedBean(null)} />
    </SiteShell>
  );
}
