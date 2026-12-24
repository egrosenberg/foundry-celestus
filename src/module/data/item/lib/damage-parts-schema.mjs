const { SchemaField, ArrayField, StringField } = foundry.data.fields;

export const DamagePartsSchema = () =>
  new ArrayField(
    new SchemaField({
      formula: new StringField(),
      types: new ArrayField(new StringField({ initial: "physical" })),
    }),
  );
