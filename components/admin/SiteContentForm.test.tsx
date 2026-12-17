import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, mock, test } from "bun:test";

import SiteContentForm from "@/components/admin/SiteContentForm";
import { itemLabels, SITE_CONTENT_FIELDS } from "@/lib/site-content";
import type { FormState } from "@/lib/validation/auth";

const PHOTO = "https://crm-world.org.ng/wp-content/uploads/2024/08/portrait.png";

function setup(result: FormState) {
  // Typed like a real form action; the tests read its calls' FormData.
  const action = mock(async (...args: [FormState, FormData]): Promise<FormState> => {
    void args;
    return result;
  });
  const field = SITE_CONTENT_FIELDS.team;
  render(
    <SiteContentForm
      action={action}
      label={field.label}
      hint={field.hint}
      kind={field.kind}
      max={field.max}
      initialText=""
      initialArticles={[{ title: "Prof. A. Example", body: "Provost" }]}
      item={itemLabels("team")}
    />,
  );
  return { action, user: userEvent.setup() };
}

describe("SiteContentForm (team)", () => {
  test("each person has a name, a role and an optional photo link, sent in order", async () => {
    const { user, action } = setup({ status: "success", message: "Saved." });
    await user.type(screen.getByLabelText("Person 1: photo link (optional)"), PHOTO);
    await user.click(screen.getByRole("button", { name: "Add a person" }));
    await user.type(screen.getByLabelText("Person 2: name"), "Pst. B. Example");
    await user.type(screen.getByLabelText("Person 2: role"), "Registrar");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const sent = action.mock.calls[0][1];
    expect(sent.getAll("title")).toEqual(["Prof. A. Example", "Pst. B. Example"]);
    expect(sent.getAll("body")).toEqual(["Provost", "Registrar"]);
    expect(sent.getAll("image")).toEqual([PHOTO, ""]);
    expect(await screen.findByText("Saved.")).toBeInTheDocument();
  });

  test("a list's error is shown (a list has no single box to show it beside)", async () => {
    const message = "A photo must be an image link on crm-world.org.ng.";
    const { user } = setup({ status: "error", message, fieldErrors: { value: [message] } });
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
