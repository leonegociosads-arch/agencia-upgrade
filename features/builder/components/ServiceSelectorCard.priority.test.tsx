// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SERVICE_IDS, SERVICES } from "../data/services";
import ServiceSelectorCard from "./ServiceSelectorCard";

afterEach(cleanup);

describe("ServiceSelectorCard — carta desenhada em código (2.0)", () => {
  it.each(SERVICE_IDS)("%s: nome e chamada são texto real, sem baixar nenhuma imagem", (serviceId) => {
    const { container } = render(
      <ServiceSelectorCard
        index={0}
        serviceId={serviceId}
        label={SERVICES[serviceId].label}
        configured={false}
        disabled={false}
        active={false}
        dimmed={false}
        onHoverChange={() => {}}
        onSelect={() => {}}
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText(SERVICES[serviceId].name)).toBeTruthy();
    expect(screen.getByText(SERVICES[serviceId].label)).toBeTruthy();
  });
});
