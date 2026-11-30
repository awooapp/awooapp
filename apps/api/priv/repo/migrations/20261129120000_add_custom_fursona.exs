defmodule Flirtual.Repo.Migrations.AddCustomFursona do
  use Ecto.Migration

  def change do
    alter table(:profiles) do
      add :custom_fursona, :text
    end
  end
end
