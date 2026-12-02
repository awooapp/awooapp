import { useSuspenseQueries } from "@tanstack/react-query";
import { MoveLeft } from "lucide-react";
import type { FC } from "react";
import { useTranslation } from "react-i18next";

import { byId, fursonasOptions, relationshipsOptions, sexualitiesOptions } from "~/api/data";
import {
	Profile,
	ProfileMonopolyList,
	ProfileRelationshipList
} from "~/api/user/profile";
import { ButtonLink } from "~/components/button";
import { Form } from "~/components/forms";
import { FormButton } from "~/components/forms/button";
import { InputAutocomplete, InputLabel, InputSelect, InputText } from "~/components/inputs";
import { InputCheckboxList } from "~/components/inputs/checkbox-list";
import { InputLanguageAutocomplete } from "~/components/inputs/specialized";
import { useBrowserLanguages } from "~/hooks/use-browser-languages";
import { useOptionalSession } from "~/hooks/use-session";
import { useLocale, useNavigate } from "~/i18n";
import { mutate, sessionKey } from "~/query";

import { nextOnboardingStepUrl, previousOnboardingStepUrl } from "../navigation";

export const Onboarding4Form: FC = () => {
	const [locale] = useLocale();
	const [{ data: sexualities }, { data: fursonas }, { data: relationshipList }] = useSuspenseQueries({
		queries: [sexualitiesOptions({ locale }), fursonasOptions({ locale }), relationshipsOptions({ locale })]
	});
	const relationships = byId(relationshipList);
	const browserLanguages = useBrowserLanguages();

	const session = useOptionalSession();
	const { t } = useTranslation();

	const navigate = useNavigate();

	if (!session) return null;
	const { user } = session;
	const { profile } = user;

	return (
		<Form
			fields={{
				relationships: profile.relationships ?? [],
				monopoly: profile.monopoly ?? [],
				languages: user.profile.languages?.length ? user.profile.languages : browserLanguages,
				sexualityId: user.profile.sexualities || [],
				fursonaId: user.profile.fursonas || [],
				customFursona: user.profile.customFursona ?? ""
			}}
			className="flex flex-col gap-8"
			requireChange={false}
			onSubmit={async ({ ...values }) => {
				const newProfile = await Profile.update(user.id, {
					...values,
					relationships: values.relationships ?? [],
					monopoly: values.monopoly ?? [],
					languages: values.languages
				});

				await mutate(sessionKey(), {
					...session,
					user: {
						...user,
						profile: newProfile
					}
				});

				navigate(nextOnboardingStepUrl("details")!);
			}}
		>
			{({ FormField, fields }) => (
				<>
					<FormField name="relationships">
						{(field) => (
							<>
								<InputLabel>{t("im_open_to")}</InputLabel>
								<InputCheckboxList
									{...field.props}
									items={ProfileRelationshipList.map((item) => ({
										key: item,
										label: relationships[item]?.name ?? item
									}))}
								/>
							</>
						)}
					</FormField>
					<FormField name="sexualityId">
						{(field) => (
							<>
								<InputLabel>{t("sexuality")}</InputLabel>
								<InputAutocomplete
									{...field.props}
									options={sexualities.map((sexuality) => {
										const { id, name, definition, definitionLink } = sexuality;

										return {
											key: id,
											label: name ?? id,
											definition,
											definitionLink
										};
									})}
									limit={3}
									placeholder={t("select_your_sexualities")}
								/>
							</>
						)}
					</FormField>
					<FormField name="fursonaId">
						{(field) => (
							<>
								<InputLabel>{t("main_fursona_species")}</InputLabel>
								<InputSelect
									optional
									options={fursonas.map(({ id, name }) => ({ id, name }))}
									placeholder={t("select_your_fursona_species")}
									value={field.props.value[0] ?? null}
									onChange={(value) => field.props.onChange(value ? [value] : [])}
								/>
								{fields.fursonaId.props.value.includes("other") && (
									<FormField name="customFursona">
										{(field) => (
											<InputText {...field.props} maxLength={64} placeholder={t("type_your_species")} />
										)}
									</FormField>
								)}
							</>
						)}
					</FormField>
					<FormField name="monopoly">
						{(field) => (
							<>
								<InputLabel>{t("relationship_type")}</InputLabel>
								<InputCheckboxList
									{...field.props}
									items={ProfileMonopolyList.map((value) => ({
										key: value,
										label: t(value)
									}))}
								/>
							</>
						)}
					</FormField>
					<FormField name="languages">
						{(field) => (
							<>
								<InputLabel>{t("language")}</InputLabel>
								<InputLanguageAutocomplete limit={5} {...field.props} />
							</>
						)}
					</FormField>
					<div className="flex justify-end gap-2">
						<ButtonLink
							className="flex w-fit flex-row gap-2 opacity-75"
							href={previousOnboardingStepUrl("details")!}
							kind="tertiary"
							size="sm"
						>
							<MoveLeft className="size-5" />
							<span>{t("back")}</span>
						</ButtonLink>
						<FormButton className="min-w-36" size="sm" />
					</div>
				</>
			)}
		</Form>
	);
};
