guild: design-ui (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input [layerNamesInDeclarationOrder, declarations]. Each declaration [selector, layerNameOrNull, importantBoolean, valueString] already matches the same element and property. Return the winning value or null for no declarations.
Specificity is a lexicographic triple counting #id, then .class / [attr] / ordinary :pseudo, then type / ::pseudo-element. * and combinators (whitespace, >, +, ~) add zero. Identifiers use ASCII letters, digits, underscore and hyphen. Attributes are presence-only.
Functional :is(...), :not(...), :has(...) contribute the maximum specificity of their comma-separated selector arguments, including nested functions. :where(...) and its contents contribute zero. All selector lists, including a top-level list, score their maximum branch for this task.
All inputs use only this valid grammar. Repeated components count repeatedly. For equal importance and layer priority compare specificity, then prefer the later declaration.
Important beats normal. Normal unlayered beats layered, and later layers beat earlier. For important declarations this layer order reverses completely, including the position of unlayered.
